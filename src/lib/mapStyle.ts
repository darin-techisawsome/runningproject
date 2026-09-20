/**
 * Keyless dark basemap for MapLibre.
 *
 * CARTO was the obvious dark option but now watermarks unauthenticated tiles with
 * "API KEY REQUIRED", and Wikimedia's tile server returns 403 to third parties. Esri's Dark Gray
 * Canvas serves without a key or account, and matches the app's dark surface.
 *
 * Esri splits cartography from labels, so the reference layer is drawn over the base — without it
 * the map has no street names. Note the URL template is {z}/{y}/{x}: Esri orders row before column,
 * the reverse of the usual XYZ scheme.
 *
 * Attribution is required by Esri's terms and is surfaced via MapView's `attributionEnabled`.
 * Their public services are fine for development; a shipped app should hold an ArcGIS account or
 * move to self-hosted tiles.
 */
const ESRI_BASE = 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas';

export const ESRI_DARK_STYLE = {
  version: 8,
  sources: {
    esriBase: {
      type: 'raster',
      tiles: [`${ESRI_BASE}/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`],
      tileSize: 256,
      maxzoom: 18,
      attribution: 'Esri, HERE, Garmin, © OpenStreetMap contributors',
    },
    esriLabels: {
      type: 'raster',
      tiles: [`${ESRI_BASE}/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`],
      tileSize: 256,
      maxzoom: 18,
    },
  },
  layers: [
    { id: 'background', type: 'background', paint: { 'background-color': '#0B0E1A' } },
    { id: 'esri-base', type: 'raster', source: 'esriBase' },
    { id: 'esri-labels', type: 'raster', source: 'esriLabels' },
  ],
} as const;
