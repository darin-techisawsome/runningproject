import { destinationPoint, type LatLng } from '@/lib/geo';

/** Vertices used to approximate a metre-radius circle as a polygon. */
const CIRCLE_VERTICES = 48;

export function lineFeature(points: LatLng[]) {
  return {
    type: 'Feature' as const,
    properties: {},
    geometry: {
      type: 'LineString' as const,
      coordinates: points.map((p) => [p.longitude, p.latitude]),
    },
  };
}

export function pointFeature(point: LatLng, properties: Record<string, unknown> = {}) {
  return {
    type: 'Feature' as const,
    properties,
    geometry: { type: 'Point' as const, coordinates: [point.longitude, point.latitude] },
  };
}

/**
 * Circle of a real-world radius, as a polygon. MapLibre's CircleLayer sizes in screen pixels, so a
 * claim radius that must stay honest at every zoom has to be drawn as geometry instead.
 */
export function circleFeature(center: LatLng, radiusMeters: number, properties: Record<string, unknown> = {}) {
  const ring: [number, number][] = [];
  for (let i = 0; i <= CIRCLE_VERTICES; i += 1) {
    const p = destinationPoint(center, radiusMeters, (i * 360) / CIRCLE_VERTICES);
    ring.push([p.longitude, p.latitude]);
  }
  return {
    type: 'Feature' as const,
    properties,
    geometry: { type: 'Polygon' as const, coordinates: [ring] },
  };
}

export function featureCollection<T>(features: T[]) {
  return { type: 'FeatureCollection' as const, features };
}
