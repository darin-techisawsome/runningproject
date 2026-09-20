import React, { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Camera,
  FillLayer,
  LineLayer,
  MapView,
  ShapeSource,
  UserLocation,
  type CameraRef,
} from '@maplibre/maplibre-react-native';
import { Screen } from '@/components/ui/Screen';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { theme } from '@/components/ui/theme';
import { api } from '@/lib/api/client';
import { getStravaStatus, uploadRunToStrava, type StravaUploadResult } from '@/lib/strava/api';
import { connectStrava, isStravaConfigured } from '@/lib/strava/auth';
import { hexToRgba } from '@/lib/color';
import { ESRI_DARK_STYLE } from '@/lib/mapStyle';
import { circleFeature, featureCollection, lineFeature } from '@/lib/geojson';
import { formatDuration, formatKm, formatPace } from '@/lib/format';
import { useRunTracker } from '../hooks/useRunTracker';
import { useCurrentLocation } from '../hooks/useCurrentLocation';
import { useDeviceGate } from '../hooks/useDeviceGate';
import { useLootMapPoints } from '../hooks/useLootMapPoints';
import { useSuggestedRoute, ROUTE_TARGETS_M } from '../hooks/useSuggestedRoute';
import { LootRadarItem, RARITY_COLOR, CLAIM_RADIUS_M } from '../components/LootRadarItem';
import { DeviceUnsupportedNotice } from '../components/DeviceUnsupportedNotice';
import type { LootBox } from '@/types/models';

/** Mission District, SF — shown immediately so the map never waits on a live GPS fix to render. */
const FALLBACK_ORIGIN = { latitude: 37.7599, longitude: -122.4148 };

export function MapScreen() {
  // Resolved before any GPS/location work starts — see useCurrentLocation's `enabled` gate below.
  const deviceGate = useDeviceGate();

  const tracker = useRunTracker();
  const location = useCurrentLocation(deviceGate === 'allowed');
  const queryClient = useQueryClient();
  const cameraRef = useRef<CameraRef>(null);
  const hasCenteredOnLiveFix = useRef(false);

  const lootQuery = useQuery({ queryKey: ['lootBoxes'], queryFn: api.getLootBoxes });
  const lootBoxes = lootQuery.data ?? [];

  const originCoords = location.coords
    ? { latitude: location.coords.latitude, longitude: location.coords.longitude }
    : FALLBACK_ORIGIN;
  const lootPoints = useLootMapPoints(originCoords, lootBoxes);
  const suggested = useSuggestedRoute(location.coords ? originCoords : null);

  const lootShapes = useMemo(
    () =>
      featureCollection(
        lootBoxes.flatMap((loot) => {
          const point = lootPoints.get(loot.id);
          if (!point) return [];
          return [circleFeature(point, CLAIM_RADIUS_M, { color: RARITY_COLOR[loot.rarity] })];
        }),
      ),
    [lootBoxes, lootPoints],
  );

  // Recenter once, the moment a real fix arrives — not on every subsequent update, or the map would jitter.
  useEffect(() => {
    if (!location.coords || hasCenteredOnLiveFix.current) return;
    hasCenteredOnLiveFix.current = true;
    cameraRef.current?.setCamera({
      centerCoordinate: [location.coords.longitude, location.coords.latitude],
      zoomLevel: 14,
      animationDuration: 600,
    });
  }, [location.coords]);

  // Keep the runner centred while a run is live. Outside a run the map stays wherever they panned it.
  useEffect(() => {
    if (tracker.status !== 'tracking' || !location.coords) return;
    cameraRef.current?.setCamera({
      centerCoordinate: [location.coords.longitude, location.coords.latitude],
      animationDuration: 500,
    });
  }, [tracker.status, location.coords]);

  const claimMutation = useMutation({
    mutationFn: (lootId: string) => api.claimLoot(lootId),
    onSuccess: (_, lootId) => {
      queryClient.setQueryData<LootBox[] | undefined>(['lootBoxes'], (prev) =>
        prev?.filter((l) => l.id !== lootId),
      );
    },
  });

  const stravaQuery = useQuery({
    queryKey: ['stravaStatus'],
    queryFn: getStravaStatus,
    enabled: isStravaConfigured,
  });
  const stravaConnected = stravaQuery.data?.connected ?? false;

  const connectMutation = useMutation({
    mutationFn: connectStrava,
    onSuccess: (res) => {
      if (res.connected) {
        queryClient.invalidateQueries({ queryKey: ['stravaStatus'] });
        Alert.alert('Strava connected', 'Future runs can be pushed to your Strava account.');
      }
    },
    onError: (err: Error) => Alert.alert('Strava connection failed', err.message),
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await api.submitRun(tracker.distanceMeters, tracker.elapsedSec);
      let strava: StravaUploadResult | null = null;
      let stravaFailed = false;

      if (stravaConnected && tracker.startedAt) {
        // A Strava failure must not read as a failed run submission — the run is already banked.
        try {
          strava = await uploadRunToStrava({
            distanceMeters: tracker.distanceMeters,
            durationSec: tracker.elapsedSec,
            startedAt: tracker.startedAt,
          });
        } catch {
          stravaFailed = true;
        }
      }

      return { res, strava, stravaFailed };
    },
    onSuccess: ({ res, strava, stravaFailed }) => {
      const suffix = strava
        ? '\nPushed to Strava.'
        : stravaFailed
          ? '\nCould not push to Strava — try again from your profile.'
          : '';
      Alert.alert('Run submitted', `+${res.points} points earned.${suffix}`);
      tracker.reset();
    },
  });

  const handlePrimaryAction = async () => {
    if (tracker.status === 'tracking') {
      tracker.pause();
      return;
    }
    if (tracker.status !== 'idle' && tracker.status !== 'paused') return;

    const result = tracker.status === 'idle' ? await tracker.start() : await tracker.resume();
    if (!result.ok) {
      Alert.alert(tracker.status === 'idle' ? "Can't start your run" : "Can't resume your run", result.reason);
    }
  };

  // The permission/services state and any live GPS failure, resolved into one banner. Previously
  // a granted-but-fixless device read "Live GPS lock — acquiring coordinates…" indefinitely.
  const gps = useMemo(() => {
    if (location.status === 'checking') {
      return { tone: theme.colors.gold, label: 'Requesting location access…', canRetry: false };
    }
    if (location.status === 'denied') {
      return {
        tone: theme.colors.danger,
        label: 'Location permission denied — enable it for CrewRun in device settings.',
        canRetry: true,
      };
    }
    if (location.status === 'disabled') {
      return {
        tone: theme.colors.danger,
        label: 'Location services are off — turn on GPS in device settings.',
        canRetry: true,
      };
    }
    if (!location.coords) {
      return location.error
        ? { tone: theme.colors.danger, label: location.error, canRetry: true }
        : {
            tone: theme.colors.gold,
            label: location.timedOut
              ? 'Still searching for a GPS signal — head outdoors, or set location mode to High accuracy.'
              : 'Location access granted — acquiring GPS…',
            canRetry: location.timedOut,
          };
    }
    return {
      tone: theme.colors.success,
      label: `Live GPS lock — ${location.coords.latitude.toFixed(5)}, ${location.coords.longitude.toFixed(5)} (±${Math.round(location.coords.accuracy ?? 0)}m)`,
      canRetry: false,
    };
  }, [location.status, location.coords, location.error, location.timedOut]);

  const primaryLabel = tracker.status === 'idle' ? 'Start run' : tracker.status === 'tracking' ? 'Pause' : 'Resume';

  if (deviceGate === 'checking') {
    return (
      <Screen>
        <View style={styles.centerFill}>
          <ActivityIndicator color={theme.colors.accent} />
        </View>
      </Screen>
    );
  }

  if (deviceGate === 'blocked') {
    return <DeviceUnsupportedNotice />;
  }

  return (
    <Screen>
      <Text style={styles.heading}>Track & Discover</Text>

      <Card style={styles.gpsCard} accentColor={gps.tone}>
        <View style={styles.gpsRow}>
          <View style={[styles.gpsDot, { backgroundColor: gps.tone }]} />
          <Text style={styles.gpsLabel}>{gps.label}</Text>
          {gps.canRetry && (
            <Pressable onPress={location.retry} hitSlop={10}>
              <Text style={styles.gpsAction}>Retry</Text>
            </Pressable>
          )}
        </View>
      </Card>

      <View style={styles.mapContainer}>
        <MapView
          style={StyleSheet.absoluteFill}
          mapStyle={ESRI_DARK_STYLE}
          logoEnabled={false}
          attributionEnabled={true}
          compassEnabled={true}
        >
          <Camera
            ref={cameraRef}
            defaultSettings={{
              centerCoordinate: [originCoords.longitude, originCoords.latitude],
              zoomLevel: 14,
            }}
          />
          <UserLocation visible={true} />

          {/* Layer order here is document order — later sources draw on top, so the tracked run
              stays above the suggestion and loot sits above both. */}
          {suggested.route && (
            <ShapeSource id="suggested-route" shape={lineFeature(suggested.route.points)}>
              <LineLayer
                id="suggested-route-line"
                style={{
                  lineColor: theme.colors.violet,
                  lineWidth: 3,
                  lineDasharray: [2, 2],
                  lineCap: 'round',
                }}
              />
            </ShapeSource>
          )}

          {tracker.path.length > 1 && (
            <ShapeSource id="tracked-path" shape={lineFeature(tracker.path)}>
              <LineLayer
                id="tracked-path-line"
                style={{ lineColor: theme.colors.accent, lineWidth: 4, lineCap: 'round' }}
              />
            </ShapeSource>
          )}

          {lootShapes.features.length > 0 && (
            <ShapeSource id="loot-radius" shape={lootShapes}>
              <FillLayer id="loot-radius-fill" style={{ fillColor: ['get', 'color'], fillOpacity: 0.18 }} />
              <LineLayer
                id="loot-radius-stroke"
                style={{ lineColor: ['get', 'color'], lineWidth: 1.5, lineOpacity: 0.8 }}
              />
            </ShapeSource>
          )}
        </MapView>

        {!location.coords && (
          <View style={styles.mapStatusBadge} pointerEvents="none">
            <ActivityIndicator size="small" color={theme.colors.accent} />
            <Text style={styles.mapStatusLabel}>Approximate location — acquiring GPS…</Text>
          </View>
        )}
      </View>

      <Card style={styles.routeCard} accentColor={theme.colors.violet}>
        <View style={styles.routeHeader}>
          <Text style={styles.routeTitle}>Suggested route</Text>
          {suggested.route && (
            <Pressable onPress={suggested.shuffle} hitSlop={10}>
              <Text style={styles.routeAction}>Shuffle</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.chipRow}>
          {ROUTE_TARGETS_M.map((meters) => {
            const active = suggested.target === meters;
            return (
              <Pressable
                key={meters}
                onPress={() => suggested.select(meters)}
                disabled={!location.coords}
                style={[styles.chip, active && styles.chipActive, !location.coords && styles.chipDisabled]}
              >
                <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>
                  {formatKm(meters, 0)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.routeMeta}>
          {!location.coords
            ? 'Waiting for a GPS fix…'
            : suggested.isLoading
              ? 'Finding a street route…'
              : suggested.route
                ? `${formatKm(suggested.route.distanceMeters, 2)} loop from your location${
                    suggested.source === 'street'
                      ? ' — follows real streets.'
                      : ' — routing unavailable, showing a straight-line loop.'
                  }`
                : 'Pick a distance to draw a loop from your location.'}
        </Text>
      </Card>

      <Card style={styles.trackerCard}>
        <View style={styles.statRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{formatKm(tracker.distanceMeters, 2)}</Text>
            <Text style={styles.statLabel}>Distance</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{formatDuration(tracker.elapsedSec)}</Text>
            <Text style={styles.statLabel}>Time</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {tracker.avgPaceSecPerKm > 0 ? formatPace(tracker.avgPaceSecPerKm) : '—'}
            </Text>
            <Text style={styles.statLabel}>Pace</Text>
          </View>
        </View>

        {tracker.error && tracker.status === 'tracking' && (
          <Text style={styles.trackerError}>{tracker.error}</Text>
        )}

        {tracker.status === 'tracking' && !tracker.backgroundTracking && (
          <Text style={styles.trackerNote}>
            Keep CrewRun open — allow location access all the time to keep recording with the
            screen off.
          </Text>
        )}

        <View style={styles.actions}>
          <Button label={primaryLabel} onPress={handlePrimaryAction} style={styles.flexBtn} />
          {tracker.status !== 'idle' && (
            <Button
              label="Finish"
              variant="secondary"
              onPress={tracker.finish}
              style={styles.flexBtn}
            />
          )}
        </View>

        {tracker.status === 'finished' && (
          <Button
            label={submitMutation.isPending ? 'Submitting…' : 'Submit run'}
            onPress={() => submitMutation.mutate()}
            loading={submitMutation.isPending}
            style={styles.submitBtn}
          />
        )}

        {isStravaConfigured && !stravaConnected && (
          <Button
            label={connectMutation.isPending ? 'Connecting…' : 'Connect Strava'}
            variant="secondary"
            onPress={() => connectMutation.mutate()}
            loading={connectMutation.isPending}
            style={styles.submitBtn}
          />
        )}
      </Card>

      <Text style={styles.sectionTitle}>Nearby loot</Text>
      <FlatList
        data={lootBoxes}
        keyExtractor={(l) => l.id}
        renderItem={({ item }) => (
          <LootRadarItem loot={item} onClaim={(id) => claimMutation.mutate(id)} />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={styles.empty}>No loot nearby right now — check back soon.</Text>}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  centerFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heading: {
    color: theme.colors.text,
    fontFamily: theme.font.family.display,
    fontSize: theme.font.size.hero,
    letterSpacing: 0.5,
    marginTop: theme.spacing(4),
    marginBottom: theme.spacing(4),
  },
  gpsCard: { marginBottom: theme.spacing(3), paddingVertical: theme.spacing(3) },
  gpsRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing(2.5) },
  gpsDot: { width: 8, height: 8, borderRadius: 4 },
  gpsLabel: { flex: 1, color: theme.colors.text, fontFamily: theme.font.family.bodyMedium, fontSize: theme.font.size.xs },
  gpsAction: {
    color: theme.colors.accent,
    fontFamily: theme.font.family.bodySemiBold,
    fontSize: theme.font.size.xs,
  },
  mapContainer: {
    height: 260,
    borderRadius: theme.radius.md,
    overflow: 'hidden',
    marginBottom: theme.spacing(3),
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  mapStatusBadge: {
    position: 'absolute',
    top: theme.spacing(2.5),
    left: theme.spacing(2.5),
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing(2),
    backgroundColor: hexToRgba(theme.colors.surface, 0.9),
    borderRadius: theme.radius.pill,
    paddingVertical: theme.spacing(1.5),
    paddingHorizontal: theme.spacing(3),
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  mapStatusLabel: { color: theme.colors.textMuted, fontFamily: theme.font.family.bodyMedium, fontSize: theme.font.size.xs },
  routeCard: { marginBottom: theme.spacing(3) },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing(3),
  },
  routeTitle: {
    color: theme.colors.text,
    fontFamily: theme.font.family.bodySemiBold,
    fontSize: theme.font.size.sm,
  },
  routeAction: {
    color: theme.colors.violet,
    fontFamily: theme.font.family.bodySemiBold,
    fontSize: theme.font.size.xs,
  },
  chipRow: { flexDirection: 'row', gap: theme.spacing(2) },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.spacing(2),
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceAlt,
  },
  chipActive: { borderColor: theme.colors.violet, backgroundColor: theme.colors.violetMuted },
  chipDisabled: { opacity: 0.4 },
  chipLabel: {
    color: theme.colors.textMuted,
    fontFamily: theme.font.family.bodySemiBold,
    fontSize: theme.font.size.sm,
  },
  chipLabelActive: { color: theme.colors.text },
  routeMeta: {
    color: theme.colors.textMuted,
    fontFamily: theme.font.family.bodyMedium,
    fontSize: theme.font.size.xs,
    marginTop: theme.spacing(2.5),
  },
  trackerCard: { marginBottom: theme.spacing(5) },
  trackerError: {
    color: theme.colors.danger,
    fontFamily: theme.font.family.bodyMedium,
    fontSize: theme.font.size.xs,
    marginBottom: theme.spacing(3),
  },
  trackerNote: {
    color: theme.colors.textMuted,
    fontFamily: theme.font.family.bodyMedium,
    fontSize: theme.font.size.xs,
    marginBottom: theme.spacing(3),
    lineHeight: 16,
  },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: theme.spacing(4) },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { color: theme.colors.text, fontFamily: theme.font.family.display, fontSize: theme.font.size.xxl },
  statLabel: { color: theme.colors.textMuted, fontFamily: theme.font.family.bodySemiBold, fontSize: theme.font.size.xs, marginTop: theme.spacing(1) },
  actions: { flexDirection: 'row', gap: theme.spacing(3) },
  flexBtn: { flex: 1 },
  submitBtn: { marginTop: theme.spacing(3) },
  sectionTitle: {
    fontSize: theme.font.size.sm,
    fontFamily: theme.font.family.bodySemiBold,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing(2),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  list: { paddingBottom: theme.spacing(8) },
  empty: { color: theme.colors.textMuted, fontSize: theme.font.size.sm, textAlign: 'center', marginTop: theme.spacing(6) },
});
