import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
// getReactNativePersistence is real at runtime — Metro resolves firebase/auth to the SDK's RN build via
// its package.json "react-native" field, which is exactly what Firebase's own docs tell RN apps to import.
// tsc's "node" moduleResolution doesn't follow that field, so it can't see this export; safe to ignore here.
// @ts-expect-error — see comment above
import { getReactNativePersistence } from 'firebase/auth';

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
};

/** False until real credentials are dropped into .env — screens use this to show setup guidance instead of crashing. */
export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const app = getApps().length
  ? getApp()
  : initializeApp(isFirebaseConfigured ? firebaseConfig : { apiKey: 'placeholder', projectId: 'placeholder' });

// initializeAuth throws if this module re-evaluates against an already-initialized app (e.g. Fast Refresh);
// falling back to getAuth() keeps that from crashing the app in dev.
let auth: Auth;
try {
  auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch {
  auth = getAuth(app);
}

export { app, auth };
