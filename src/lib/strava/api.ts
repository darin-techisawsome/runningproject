import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from '@/lib/firebase/client';

const functions = getFunctions(app);

export interface StravaStatus {
  connected: boolean;
  athleteId: number | null;
}

export interface StravaUploadResult {
  activityId: number;
  url: string;
}

export interface RunUpload {
  distanceMeters: number;
  durationSec: number;
  startedAt: string;
  name?: string;
}

export function callStravaConnect(code: string) {
  return httpsCallable<{ code: string }, { connected: boolean; athleteId: number }>(
    functions,
    'stravaConnect',
  )({ code }).then((r) => r.data);
}

export function getStravaStatus() {
  return httpsCallable<void, StravaStatus>(functions, 'stravaStatus')().then((r) => r.data);
}

export function uploadRunToStrava(run: RunUpload) {
  return httpsCallable<RunUpload, StravaUploadResult>(
    functions,
    'stravaUploadRun',
  )(run).then((r) => r.data);
}
