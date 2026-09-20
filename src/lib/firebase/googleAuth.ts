import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from './client';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '';

const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
};

/**
 * Google rejects a "Web application" OAuth client used directly from a native app ("doesn't
 * comply with Google's OAuth 2.0 policy") and also rejects PKCE alongside response_type=id_token.
 * The Google-sanctioned pattern for native apps is an "Android" type OAuth client (tied to the
 * app's package name + signing certificate, no client secret) using the authorization-code flow
 * with PKCE, then exchanging the code for tokens directly — which is what this does.
 */
export async function signInWithGoogle(): Promise<void> {
  if (!GOOGLE_ANDROID_CLIENT_ID) {
    throw new Error('Google sign-in is not configured yet (missing EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID).');
  }

  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'crewrun', path: 'auth/callback' });

  const request = new AuthSession.AuthRequest({
    clientId: GOOGLE_ANDROID_CLIENT_ID,
    scopes: ['openid', 'profile', 'email'],
    redirectUri,
    responseType: AuthSession.ResponseType.Code,
  });

  const result = await request.promptAsync(discovery);
  if (result.type !== 'success') return;

  const tokenResult = await AuthSession.exchangeCodeAsync(
    {
      clientId: GOOGLE_ANDROID_CLIENT_ID,
      code: result.params.code,
      redirectUri,
      extraParams: { code_verifier: request.codeVerifier ?? '' },
    },
    discovery,
  );

  const idToken = tokenResult.idToken;
  if (!idToken) throw new Error('Google sign-in did not return an ID token.');

  await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
}
