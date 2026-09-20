import { initializeApp } from 'firebase-admin/app';
import { defineSecret, defineString } from 'firebase-functions/params';
import { HttpsError, onCall, type CallableRequest } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions';
import {
  createManualActivity,
  exchangeCodeForTokens,
  getFreshAccessToken,
  readTokens,
  saveTokens,
} from './strava';

initializeApp();

const STRAVA_CLIENT_ID = defineString('STRAVA_CLIENT_ID');
const STRAVA_CLIENT_SECRET = defineSecret('STRAVA_CLIENT_SECRET');

function requireUid(request: CallableRequest): string {
  const uid = request.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Sign in before connecting Strava.');
  return uid;
}

function requireString(value: unknown, field: string, maxLength = 200): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpsError('invalid-argument', `${field} is required.`);
  }
  if (value.length > maxLength) {
    throw new HttpsError('invalid-argument', `${field} is too long.`);
  }
  return value.trim();
}

function requirePositiveNumber(value: unknown, field: string, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
    throw new HttpsError('invalid-argument', `${field} must be a positive number.`);
  }
  if (value > max) {
    throw new HttpsError('invalid-argument', `${field} is implausibly large.`);
  }
  return value;
}

/** Exchanges a Strava authorization code for tokens and stores them server-side. */
export const stravaConnect = onCall(
  { secrets: [STRAVA_CLIENT_SECRET] },
  async (request) => {
    const uid = requireUid(request);
    const code = requireString(request.data?.code, 'code', 512);

    try {
      const tokens = await exchangeCodeForTokens(
        STRAVA_CLIENT_ID.value(),
        STRAVA_CLIENT_SECRET.value(),
        code,
      );
      await saveTokens(uid, tokens);
      return { connected: true, athleteId: tokens.athleteId };
    } catch (err) {
      logger.error('stravaConnect failed', { uid, err: String(err) });
      throw new HttpsError('internal', 'Could not complete the Strava connection.');
    }
  },
);

/** Reports whether the signed-in user has Strava linked, so the UI can offer the right action. */
export const stravaStatus = onCall(async (request) => {
  const uid = requireUid(request);
  const tokens = await readTokens(uid);
  return { connected: tokens !== null, athleteId: tokens?.athleteId ?? null };
});

/** Pushes a completed CrewRun run to Strava as a manual activity. */
export const stravaUploadRun = onCall(
  { secrets: [STRAVA_CLIENT_SECRET] },
  async (request) => {
    const uid = requireUid(request);

    const distanceMeters = requirePositiveNumber(request.data?.distanceMeters, 'distanceMeters', 500_000);
    const durationSec = requirePositiveNumber(request.data?.durationSec, 'durationSec', 86_400);
    const startedAtRaw = requireString(request.data?.startedAt, 'startedAt', 64);
    const startedAt = new Date(startedAtRaw);
    if (Number.isNaN(startedAt.getTime())) {
      throw new HttpsError('invalid-argument', 'startedAt must be a valid ISO 8601 timestamp.');
    }

    const name =
      typeof request.data?.name === 'string' && request.data.name.trim() !== ''
        ? requireString(request.data.name, 'name', 100)
        : 'CrewRun run';

    const accessToken = await getFreshAccessToken(
      uid,
      STRAVA_CLIENT_ID.value(),
      STRAVA_CLIENT_SECRET.value(),
    );
    if (!accessToken) {
      throw new HttpsError('failed-precondition', 'Strava is not connected for this account.');
    }

    try {
      const { activityId } = await createManualActivity(accessToken, {
        name,
        distanceMeters,
        durationSec,
        startedAt: startedAt.toISOString(),
      });
      return { activityId, url: `https://www.strava.com/activities/${activityId}` };
    } catch (err) {
      logger.error('stravaUploadRun failed', { uid, err: String(err) });
      throw new HttpsError('internal', 'Could not push this run to Strava.');
    }
  },
);
