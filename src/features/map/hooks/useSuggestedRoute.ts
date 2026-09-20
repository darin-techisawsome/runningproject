import { useCallback, useEffect, useState } from 'react';
import type { LatLng } from '@/lib/geo';
import { generateLoopRoute, type SuggestedRoute } from '@/lib/route';
import { generateStreetLoop } from '@/lib/osrm';

export const ROUTE_TARGETS_M = [3000, 5000, 10000] as const;
export type RouteTarget = (typeof ROUTE_TARGETS_M)[number];

/** Rotates the loop by an irrational-ish step so repeated shuffles don't revisit the same headings. */
const SHUFFLE_STEP_DEG = 67;

export type RouteSource = 'street' | 'geometric';

/**
 * The loop is pinned to the position held when it was chosen, not to the live fix. Regenerating it
 * against every GPS update would slide the route along with the runner, so it could never be
 * finished — `shuffle` is the only thing that re-anchors it to where they are now.
 *
 * OSRM is asked for a street-following loop first; the local geometric circle is the fallback when
 * the public server is unreachable or rate-limits us, so the feature degrades instead of breaking.
 */
export function useSuggestedRoute(origin: LatLng | null) {
  const [anchor, setAnchor] = useState<LatLng | null>(null);
  const [target, setTarget] = useState<RouteTarget | null>(null);
  const [bearing, setBearing] = useState(0);

  const [route, setRoute] = useState<SuggestedRoute | null>(null);
  const [source, setSource] = useState<RouteSource | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!anchor || target === null) {
      setRoute(null);
      setSource(null);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;
    setIsLoading(true);

    (async () => {
      let street = null;
      try {
        street = await generateStreetLoop(anchor, target, bearing, controller.signal);
      } catch {
        street = null;
      }
      if (cancelled) return;

      if (street) {
        setRoute(street);
        setSource('street');
      } else {
        setRoute(generateLoopRoute(anchor, target, bearing));
        setSource('geometric');
      }
      setIsLoading(false);
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [anchor, target, bearing]);

  const select = useCallback(
    (next: RouteTarget) => {
      // Tapping the active distance clears the suggestion rather than redrawing the same loop.
      if (target === next) {
        setTarget(null);
        setAnchor(null);
        return;
      }
      if (!origin) return;
      setTarget(next);
      setAnchor(origin);
    },
    [target, origin],
  );

  const shuffle = useCallback(() => {
    setBearing((b) => (b + SHUFFLE_STEP_DEG) % 360);
    if (origin) setAnchor(origin);
  }, [origin]);

  return { route, source, isLoading, target, select, shuffle };
}
