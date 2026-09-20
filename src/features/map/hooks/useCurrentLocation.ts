import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { describeLocationError } from '@/lib/location';

export type LocationPermissionStatus = 'checking' | 'granted' | 'denied' | 'disabled';

const WATCH_OPTIONS: Location.LocationOptions = {
  accuracy: Location.Accuracy.Balanced,
  timeInterval: 5000,
  distanceInterval: 10,
};

/** How long to wait on a first fix before telling the runner it's taking unusually long. */
const FIRST_FIX_TIMEOUT_MS = 20_000;

export function useCurrentLocation(enabled = true) {
  const [status, setStatus] = useState<LocationPermissionStatus>('checking');
  const [coords, setCoords] = useState<Location.LocationObjectCoords | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [attempt, setAttempt] = useState(0);

  /** Re-run the whole permission/fix sequence — for after the runner fixes device settings. */
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    if (!enabled) return;

    let subscription: Location.LocationSubscription | null = null;
    let cancelled = false;

    (async () => {
      setStatus('checking');
      setError(null);

      const { status: permission } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;
      if (permission !== 'granted') {
        setStatus('denied');
        return;
      }

      // Granted permission does not mean the device's location master switch is on. When it
      // isn't, every read below fails with an opaque native message, so name it up front.
      const servicesOn = await Location.hasServicesEnabledAsync();
      if (cancelled) return;
      if (!servicesOn) {
        setStatus('disabled');
        return;
      }
      setStatus('granted');

      // Seed from any cached fix so the map and route controls are usable immediately, rather than
      // blocking on a live fix — which can take a while outdoors and never arrives on an emulator
      // whose fused provider isn't being fed.
      try {
        const lastKnown = await Location.getLastKnownPositionAsync();
        if (lastKnown && !cancelled) setCoords(lastKnown.coords);
      } catch {
        // A missing cached fix is normal on first launch; the live read below is what matters.
      }
      if (cancelled) return;

      try {
        const initial = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
          // Lets Android offer to fix a low-accuracy location mode inline instead of just failing.
          mayShowUserSettingsDialog: true,
        });
        if (!cancelled) setCoords(initial.coords);
      } catch (e) {
        // Not fatal — a cold one-shot often fails where the stream below still succeeds — but it
        // must be recorded, or the UI goes on claiming a GPS lock it has never had.
        if (!cancelled) setError(describeLocationError(e));
      }
      if (cancelled) return;

      try {
        const sub = await Location.watchPositionAsync(
          WATCH_OPTIONS,
          (loc) => {
            if (cancelled) return;
            setCoords(loc.coords);
            setError(null);
          },
          (reason) => {
            if (!cancelled) setError(describeLocationError(reason));
          },
        );
        // The effect can be torn down while the awaits above are still in flight, in which case
        // cleanup already ran with nothing to remove. Drop the watcher rather than leak it.
        if (cancelled) sub.remove();
        else subscription = sub;
      } catch (e) {
        if (!cancelled) setError(describeLocationError(e));
      }
    })();

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [enabled, attempt]);

  // "Acquiring…" forever is indistinguishable from a broken GPS, so time the wait out loud.
  useEffect(() => {
    if (!enabled || status !== 'granted' || coords) {
      setTimedOut(false);
      return;
    }
    const timer = setTimeout(() => setTimedOut(true), FIRST_FIX_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [enabled, status, coords, attempt]);

  return { status, coords, error, timedOut, retry };
}
