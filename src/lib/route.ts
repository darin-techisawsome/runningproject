import { destinationPoint, haversineMeters, type LatLng } from '@/lib/geo';

/** Vertex count for a generated loop. High enough to read as a curve at street zoom. */
const LOOP_VERTICES = 64;

export interface SuggestedRoute {
  points: LatLng[];
  /** Actual drawn length, which is what the runner will cover — not the requested target. */
  distanceMeters: number;
  targetMeters: number;
  bearingDeg: number;
}

/**
 * Builds a closed loop of roughly `targetMeters` that starts and ends at `origin`, by placing the
 * circle's centre one radius away along `bearingDeg` so the origin sits on the circumference.
 *
 * This is pure geometry with no street data behind it — the loop will cross buildings and water.
 * It is a distance target to follow loosely, not turn-by-turn navigation.
 */
export function generateLoopRoute(
  origin: LatLng,
  targetMeters: number,
  bearingDeg = 0,
): SuggestedRoute {
  // A regular n-gon inscribed in radius r has perimeter 2·n·r·sin(π/n), not 2πr. Solving for r
  // against that makes the polyline actually measure targetMeters rather than ~0.1% short.
  const radius = targetMeters / (2 * LOOP_VERTICES * Math.sin(Math.PI / LOOP_VERTICES));
  const center = destinationPoint(origin, radius, bearingDeg);

  // Sweep from the origin's own bearing on the circle so the loop opens and closes there.
  const startAngle = bearingDeg + 180;
  const step = 360 / LOOP_VERTICES;

  const points: LatLng[] = [];
  for (let i = 0; i < LOOP_VERTICES; i += 1) {
    points.push(destinationPoint(center, radius, startAngle + i * step));
  }
  points.push(points[0]);

  return {
    points,
    distanceMeters: routeLength(points),
    targetMeters,
    bearingDeg,
  };
}

export function routeLength(points: LatLng[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += haversineMeters(points[i - 1], points[i]);
  }
  return total;
}
