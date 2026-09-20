import { useMemo } from 'react';
import { haversineMeters, type LatLng } from '@/lib/geo';
import type { LootBox } from '@/types/models';

/** Loot beyond this range isn't worth drawing on the map. */
const NEARBY_RADIUS_M = 2000;

export interface LootMapPoint extends LatLng {
  distanceMeters: number;
}

/**
 * Reads each loot box's real `(latitude, longitude)` and returns only the ones near the
 * runner, with distance computed live via haversine from the current GPS fix — not the
 * static `distanceMeters` mock field, which is display-only for the list view. Loot
 * missing a coordinate (not yet placed by the backend) is skipped rather than guessed at.
 */
export function useLootMapPoints(origin: LatLng | null, lootBoxes: LootBox[]): Map<string, LootMapPoint> {
  return useMemo(() => {
    const points = new Map<string, LootMapPoint>();
    if (!origin) return points;

    for (const loot of lootBoxes) {
      if (loot.latitude == null || loot.longitude == null) continue;

      const point: LatLng = { latitude: loot.latitude, longitude: loot.longitude };
      const distanceMeters = haversineMeters(origin, point);
      if (distanceMeters > NEARBY_RADIUS_M) continue;

      points.set(loot.id, { ...point, distanceMeters });
    }

    return points;
  }, [origin, lootBoxes]);
}
