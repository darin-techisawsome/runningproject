import { destinationPoint, type LatLng } from '@/lib/geo';
import { routeLength } from '@/lib/route';

/**
 * Public OSRM demo server. Its usage policy is explicitly demo-only — it rate-limits and will
 * block sustained traffic, so a shipped build needs a self-hosted OSRM or a paid provider.
 *
 * It also only has the driving profile loaded: `/foot/`, `/walking/` and `/driving/` all return
 * byte-identical results at ~28 km/h. Routes therefore follow drivable roads and honour one-way
 * restrictions, and will miss footpaths, park trails and pedestrian-only ways.
 */
const OSRM_BASE = 'https://router.project-osrm.org';

/** Waypoints seeded around the circle. More points hug the target shape; OSRM slows with each one. */
const SEED_POINTS = 6;

/** Street routing overshoots a straight-line circle, so seeds start smaller than the naive radius. */
const INITIAL_RADIUS_SCALE = 0.75;

/** Stop calibrating once within this fraction of the requested distance. */
const DISTANCE_TOLERANCE = 0.12;

const MAX_ATTEMPTS = 3;

export interface OsrmRoute {
  points: LatLng[];
  distanceMeters: number;
  targetMeters: number;
  bearingDeg: number;
}

function seedWaypoints(origin: LatLng, radius: number, bearingDeg: number): LatLng[] {
  const step = 360 / SEED_POINTS;
  const seeds: LatLng[] = [origin];
  for (let i = 1; i < SEED_POINTS; i += 1) {
    seeds.push(destinationPoint(origin, radius, bearingDeg + i * step));
  }
  return seeds;
}

interface TripResponse {
  code: string;
  trips?: { distance: number; geometry: { coordinates: [number, number][] } }[];
}

async function requestTrip(seeds: LatLng[], signal?: AbortSignal): Promise<{ points: LatLng[]; distanceMeters: number } | null> {
  // OSRM takes lng,lat — the reverse of every LatLng in this codebase.
  const coords = seeds.map((p) => `${p.longitude.toFixed(6)},${p.latitude.toFixed(6)}`).join(';');
  const url = `${OSRM_BASE}/trip/v1/foot/${coords}?roundtrip=true&source=first&overview=full&geometries=geojson`;

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`OSRM returned ${res.status}`);

  const json = (await res.json()) as TripResponse;
  const trip = json.trips?.[0];
  if (json.code !== 'Ok' || !trip) return null;

  return {
    points: trip.geometry.coordinates.map(([longitude, latitude]) => ({ latitude, longitude })),
    distanceMeters: trip.distance,
  };
}

/**
 * Builds a street-following loop of roughly `targetMeters` starting and ending at `origin`.
 *
 * Seeds waypoints around a circle and lets OSRM's trip solver connect them along real roads, then
 * rescales the circle against what came back — a straight-line radius routes long once it has to
 * follow streets, and by how much depends entirely on the local grid.
 */
export async function generateStreetLoop(
  origin: LatLng,
  targetMeters: number,
  bearingDeg = 0,
  signal?: AbortSignal,
): Promise<OsrmRoute | null> {
  let radius = (targetMeters / (2 * Math.PI)) * INITIAL_RADIUS_SCALE;
  let best: { points: LatLng[]; distanceMeters: number } | null = null;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const trip = await requestTrip(seedWaypoints(origin, radius, bearingDeg), signal);
    if (!trip) break;

    if (!best || Math.abs(trip.distanceMeters - targetMeters) < Math.abs(best.distanceMeters - targetMeters)) {
      best = trip;
    }

    const ratio = trip.distanceMeters / targetMeters;
    if (Math.abs(ratio - 1) <= DISTANCE_TOLERANCE) break;
    radius = radius / ratio;
  }

  if (!best) return null;

  return {
    points: best.points,
    // OSRM's own figure is road distance; routeLength over the returned geometry agrees closely and
    // keeps the displayed number consistent with every other distance in the app.
    distanceMeters: routeLength(best.points),
    targetMeters,
    bearingDeg,
  };
}
