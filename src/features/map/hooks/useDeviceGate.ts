import { useEffect, useState } from 'react';
import * as Device from 'expo-device';

export type DeviceGateStatus = 'checking' | 'allowed' | 'blocked';

/** GPS tracking and the map overlay are phone-only — tablets, web, and desktop fall back to a notice. */
export function useDeviceGate(): DeviceGateStatus {
  const [status, setStatus] = useState<DeviceGateStatus>('checking');

  useEffect(() => {
    let cancelled = false;

    Device.getDeviceTypeAsync()
      .then((type) => {
        if (cancelled) return;
        // Fail open. getDeviceTypeAsync reports UNKNOWN on plenty of real handsets and on
        // emulators, and treating "not confirmed a phone" as "not a phone" costs those users
        // the entire tracking feature behind a "Phone required" notice. Only turn away a
        // form factor we positively identified as unsuitable.
        const unsupported =
          type === Device.DeviceType.TABLET ||
          type === Device.DeviceType.DESKTOP ||
          type === Device.DeviceType.TV;
        setStatus(unsupported ? 'blocked' : 'allowed');
      })
      .catch(() => {
        if (!cancelled) setStatus('allowed');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return status;
}
