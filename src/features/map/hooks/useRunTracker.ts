import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { describeLocationError } from '@/lib/location';
import {
  clearPendingRunLocations,
  startRunLocationTask,
  stopRunLocationTask,
  subscribeToRunLocations,
} from '@/lib/runLocationTask';
import { haversineMeters, type LatLng } from '@/lib/geo';

export type RunTrackerStatus = 'idle' | 'tracking' | 'paused' | 'finished';

/** Why a run could not be started or resumed — `reason` is ready to show to the runner. */
export type TrackerStartResult = { ok: true } | { ok: false; reason: string };

/** Foreground-only fallback, used when the runner declines always-on location access. */
const WATCH_OPTIONS: Location.LocationOptions = {
  accuracy: Location.Accuracy.BestForNavigation,
  timeInterval: 2000,
  distanceInterval: 5,
};

/** Drop sub-metre GPS jitter, and jumps too big to be real running between two fixes. */
const MIN_STEP_M = 1;
const MAX_STEP_M = 50;

export function useRunTracker() {
  const [status, setStatus] = useState<RunTrackerStatus>('idle');
  const [distanceMeters, setDistanceMeters] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [path, setPath] = useState<LatLng[]>([]);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backgroundTracking, setBackgroundTracking] = useState(false);

  const lastPoint = useRef<LatLng | null>(null);
  const watchSub = useRef<Location.LocationSubscription | null>(null);
  const unsubscribeTask = useRef<(() => void) | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Elapsed time is derived from the wall clock rather than counted by the interval: a
  // suspended app stops receiving ticks, so an incrementing counter silently loses every
  // second the screen was off — exactly the stretch background tracking exists to cover.
  const segmentStartMs = useRef<number | null>(null);
  const bankedSec = useRef(0);

  const readElapsed = useCallback(() => {
    const live = segmentStartMs.current ? (Date.now() - segmentStartMs.current) / 1000 : 0;
    return Math.floor(bankedSec.current + live);
  }, []);

  // Starting and stopping a location source are both async, so a quick pause→resume can
  // interleave them and let the pause's stop land *after* the resume's start — killing tracking
  // while the UI still reads 'tracking'. Run every transition through one chain instead.
  const opChain = useRef<Promise<unknown>>(Promise.resolve());
  const enqueue = useCallback(<T>(op: () => Promise<T>): Promise<T> => {
    const next = opChain.current.then(op, op);
    opChain.current = next.catch(() => undefined);
    return next;
  }, []);

  const stopSources = useCallback(async () => {
    watchSub.current?.remove();
    watchSub.current = null;

    unsubscribeTask.current?.();
    unsubscribeTask.current = null;

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    try {
      await stopRunLocationTask();
    } catch {
      // Nothing useful to do if the OS refuses to stop a task that is already gone.
    }
  }, []);

  // Never leave a GPS watcher, a foreground-service notification, or an interval behind.
  useEffect(() => {
    return () => {
      void enqueue(stopSources);
    };
  }, [enqueue, stopSources]);

  const handleFix = useCallback((loc: Location.LocationObject) => {
    const point: LatLng = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
    // A fix arriving means whatever went wrong earlier has recovered.
    setError(null);

    if (lastPoint.current) {
      const delta = haversineMeters(lastPoint.current, point);
      if (delta > MIN_STEP_M && delta < MAX_STEP_M) {
        setDistanceMeters((d) => d + delta);
        setPath((p) => [...p, point]);
      }
    } else {
      setPath((p) => [...p, point]);
    }
    lastPoint.current = point;
  }, []);

  /** Rejects if no location source could be opened, leaving nothing running. */
  const startSources = useCallback(async () => {
    await stopSources();

    // Always-on access is a bonus, not a requirement: Android 11+ sends the runner out to a
    // settings page for it, and plenty will decline. A declined prompt degrades to
    // foreground-only tracking rather than blocking the run. Only prompt when the OS will
    // actually show something — otherwise every resume bounces them to settings again.
    let background = false;
    const existing = await Location.getBackgroundPermissionsAsync();
    const backgroundPerm =
      existing.granted || !existing.canAskAgain
        ? existing
        : await Location.requestBackgroundPermissionsAsync();

    if (backgroundPerm.granted) {
      try {
        // Drop anything buffered from a previous run *before* opening the tap, or the first
        // fixes of this one get discarded along with the stale ones.
        clearPendingRunLocations();
        await startRunLocationTask();
        unsubscribeTask.current = subscribeToRunLocations((locations) => locations.forEach(handleFix));
        background = true;
      } catch {
        // Fall through to the foreground watcher below rather than failing the run outright.
        unsubscribeTask.current?.();
        unsubscribeTask.current = null;
      }
    }

    if (!background) {
      // The third argument matters: expo reports failures that happen *after* the watch is open
      // (fix lost, GPS switched off mid-run) here rather than by rejecting the promise. Without
      // it a stalled run looks healthy — the clock keeps ticking over zero distance.
      watchSub.current = await Location.watchPositionAsync(WATCH_OPTIONS, handleFix, (reason) =>
        setError(describeLocationError(reason)),
      );
    }

    setBackgroundTracking(background);

    segmentStartMs.current = Date.now();
    timerRef.current = setInterval(() => setElapsedSec(readElapsed()), 1000);
  }, [handleFix, readElapsed, stopSources]);

  /** Returns a runner-facing reason when location isn't usable, or null when it is. */
  const blockingReason = useCallback(async (): Promise<string | null> => {
    const { status: perm } = await Location.requestForegroundPermissionsAsync();
    if (perm !== 'granted') {
      return 'Enable location access for CrewRun in device settings to track a run.';
    }
    // Permission and the GPS master switch are independent — the OS grants the first happily
    // while location services are off, and then every position read fails.
    if (!(await Location.hasServicesEnabledAsync())) {
      return 'Location services are off — turn on GPS in device settings, then start your run.';
    }
    return null;
  }, []);

  const beginTracking = useCallback(async (): Promise<TrackerStartResult> => {
    const blocked = await blockingReason();
    if (blocked) return { ok: false, reason: blocked };

    // Open a location source *before* showing a live run. The reverse order meant a rejected
    // watchPositionAsync left the UI in a permanent fake run: status already 'tracking',
    // clock already counting, no watcher, and the rejection surfacing nowhere at all.
    try {
      await enqueue(startSources);
    } catch (e) {
      await enqueue(stopSources);
      return { ok: false, reason: describeLocationError(e) };
    }

    setError(null);
    setStatus('tracking');
    return { ok: true };
  }, [blockingReason, enqueue, startSources, stopSources]);

  const start = useCallback(async (): Promise<TrackerStartResult> => {
    lastPoint.current = null;
    bankedSec.current = 0;
    segmentStartMs.current = null;
    setDistanceMeters(0);
    setElapsedSec(0);
    setPath([]);

    const result = await beginTracking();
    if (result.ok) setStartedAt(new Date().toISOString());
    return result;
  }, [beginTracking]);

  const pause = useCallback(() => {
    bankedSec.current = readElapsed();
    segmentStartMs.current = null;
    setElapsedSec(bankedSec.current);
    void enqueue(stopSources);
    setBackgroundTracking(false);
    setStatus('paused');
  }, [enqueue, readElapsed, stopSources]);

  const resume = useCallback(async (): Promise<TrackerStartResult> => {
    // Don't bridge the pause gap: the first fix after resuming is unrelated to where the
    // runner stopped, so it seeds a fresh segment instead of adding a phantom straight line.
    lastPoint.current = null;
    return beginTracking();
  }, [beginTracking]);

  const finish = useCallback(() => {
    bankedSec.current = readElapsed();
    segmentStartMs.current = null;
    setElapsedSec(bankedSec.current);
    void enqueue(stopSources);
    setBackgroundTracking(false);
    setStatus('finished');
  }, [enqueue, readElapsed, stopSources]);

  const reset = useCallback(() => {
    void enqueue(stopSources);
    clearPendingRunLocations();
    lastPoint.current = null;
    bankedSec.current = 0;
    segmentStartMs.current = null;
    setDistanceMeters(0);
    setElapsedSec(0);
    setPath([]);
    setStartedAt(null);
    setError(null);
    setBackgroundTracking(false);
    setStatus('idle');
  }, [enqueue, stopSources]);

  const avgPaceSecPerKm = distanceMeters > 0 ? elapsedSec / (distanceMeters / 1000) : 0;

  return {
    status,
    distanceMeters,
    elapsedSec,
    avgPaceSecPerKm,
    path,
    startedAt,
    error,
    backgroundTracking,
    start,
    pause,
    resume,
    finish,
    reset,
  };
}
