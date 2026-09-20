/**
 * Position reads fail for a handful of mundane reasons — GPS switched off, permission revoked
 * from the settings app mid-session, no signal indoors — but the platform surfaces all of them
 * as an opaque native message. Map them onto something a runner can act on.
 */
export function describeLocationError(reason: unknown): string {
  const raw =
    reason instanceof Error ? reason.message : typeof reason === 'string' ? reason : '';

  if (/unavailable|disabled|services|settings|provider/i.test(raw)) {
    return 'Location services are unavailable — turn on GPS in device settings.';
  }
  if (/denied|permission|authoriz/i.test(raw)) {
    return 'Location permission was denied — enable it for CrewRun in device settings.';
  }
  if (/timeout|timed out/i.test(raw)) {
    return 'Timed out waiting for a GPS signal — try again outdoors.';
  }
  return raw || 'Could not read your location.';
}
