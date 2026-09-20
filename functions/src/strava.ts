import { getFirestore, type Firestore } from 'firebase-admin/firestore';

const STRAVA_TOKEN_URL = 'https://www.strava.com/oauth/token';
const STRAVA_API_BASE = 'https://www.strava.com/api/v3';

/** Refresh slightly early so a token can't expire mid-request. */
const EXPIRY_SKEW_SEC = 120;

export interface StravaTokens {
  accessToken: string;
  refreshToken: string;
  /** Unix seconds, as Strava reports it. */
  expiresAt: number;
  athleteId: number;
}

interface StravaTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  athlete?: { id: number };
}

function tokenDoc(db: Firestore, uid: string) {
  return db.doc(`users/${uid}/private/strava`);
}

async function postForm(url: string, params: Record<string, string>): Promise<unknown> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params).toString(),
  });
  const body = await res.text();
  if (!res.ok) {
    // Strava echoes the client_id on failure but never the secret; still, only the status and
    // Strava's own message are surfaced to callers.
    throw new Error(`Strava request failed (${res.status}): ${body.slice(0, 300)}`);
  }
  return JSON.parse(body);
}

export async function exchangeCodeForTokens(
  clientId: string,
  clientSecret: string,
  code: string,
): Promise<StravaTokens> {
  const json = (await postForm(STRAVA_TOKEN_URL, {
    client_id: clientId,
    client_secret: clientSecret,
    code,
    grant_type: 'authorization_code',
  })) as StravaTokenResponse;

  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token,
    expiresAt: json.expires_at,
    athleteId: json.athlete?.id ?? 0,
  };
}

async function refreshTokens(
  clientId: string,
  clientSecret: string,
  refreshToken: string,
): Promise<Omit<StravaTokens, 'athleteId'>> {
  const json = (await postForm(STRAVA_TOKEN_URL, {
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  })) as StravaTokenResponse;

  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token,
    expiresAt: json.expires_at,
  };
}

export async function saveTokens(uid: string, tokens: StravaTokens): Promise<void> {
  await tokenDoc(getFirestore(), uid).set(tokens);
}

export async function readTokens(uid: string): Promise<StravaTokens | null> {
  const snap = await tokenDoc(getFirestore(), uid).get();
  return snap.exists ? (snap.data() as StravaTokens) : null;
}

/** Returns a valid access token, refreshing and persisting it first if it is at or near expiry. */
export async function getFreshAccessToken(
  uid: string,
  clientId: string,
  clientSecret: string,
): Promise<string | null> {
  const stored = await readTokens(uid);
  if (!stored) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  if (stored.expiresAt - EXPIRY_SKEW_SEC > nowSec) return stored.accessToken;

  const refreshed = await refreshTokens(clientId, clientSecret, stored.refreshToken);
  await saveTokens(uid, { ...refreshed, athleteId: stored.athleteId });
  return refreshed.accessToken;
}

export interface ManualActivity {
  name: string;
  distanceMeters: number;
  durationSec: number;
  startedAt: string;
}

export async function createManualActivity(
  accessToken: string,
  activity: ManualActivity,
): Promise<{ activityId: number }> {
  const res = await fetch(`${STRAVA_API_BASE}/activities`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      name: activity.name,
      sport_type: 'Run',
      start_date_local: activity.startedAt,
      elapsed_time: String(Math.round(activity.durationSec)),
      distance: String(Math.round(activity.distanceMeters)),
    }).toString(),
  });

  const body = await res.text();
  if (!res.ok) {
    throw new Error(`Strava activity create failed (${res.status}): ${body.slice(0, 300)}`);
  }
  return { activityId: (JSON.parse(body) as { id: number }).id };
}
