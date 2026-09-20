import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { callStravaConnect } from './api';

WebBrowser.maybeCompleteAuthSession();

const STRAVA_CLIENT_ID = process.env.EXPO_PUBLIC_STRAVA_CLIENT_ID ?? '';

export const isStravaConfigured = Boolean(STRAVA_CLIENT_ID);

/**
 * Strava has no PKCE support and requires client_secret on the token exchange, so the app only
 * ever handles the authorization code — the exchange happens in the stravaConnect function, which
 * is where the secret lives. `/oauth/mobile/authorize` is the native variant that honours custom
 * URL schemes; the plain `/oauth/authorize` endpoint rejects them.
 */
const discovery = {
  authorizationEndpoint: 'https://www.strava.com/oauth/mobile/authorize',
  tokenEndpoint: 'https://www.strava.com/oauth/token',
};

export async function connectStrava(): Promise<{ connected: boolean; athleteId?: number }> {
  if (!isStravaConfigured) {
    throw new Error('Strava is not configured yet (missing EXPO_PUBLIC_STRAVA_CLIENT_ID).');
  }

  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'crewrun', path: 'strava/callback' });

  const request = new AuthSession.AuthRequest({
    clientId: STRAVA_CLIENT_ID,
    // Strava wants comma-separated scopes, but AuthRequest joins them with spaces. Fine for a
    // single scope — adding a second one here requires overriding `scope` via extraParams.
    scopes: ['activity:write'],
    redirectUri,
    responseType: AuthSession.ResponseType.Code,
    extraParams: { approval_prompt: 'auto' },
    usePKCE: false,
  });

  const result = await request.promptAsync(discovery);
  if (result.type !== 'success') return { connected: false };

  return callStravaConnect(result.params.code);
}
