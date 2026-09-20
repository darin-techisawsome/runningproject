import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '@/lib/firebase/client';
import { loadOnboarding } from './onboardingPersistence';
import { useAuthStore } from './authStore';

// TEMPORARY TEST MODE: set EXPO_PUBLIC_DEV_SKIP_AUTH=true in .env to auto-enter guest mode on
// launch so you don't have to sign in every reload while testing. Remove the .env line (or set
// it to false) to go back to normal sign-in. Only takes effect in dev builds (__DEV__).
const DEV_SKIP_AUTH = __DEV__ && process.env.EXPO_PUBLIC_DEV_SKIP_AUTH === 'true';

/** Hydrates the auth store from the Firebase session on launch and keeps it in sync. */
export function useAuthBootstrap() {
  const setUser = useAuthStore((s) => s.setUser);
  const setInitializing = useAuthStore((s) => s.setInitializing);
  const hydrateOnboarding = useAuthStore((s) => s.hydrateOnboarding);
  const enterGuestMode = useAuthStore((s) => s.enterGuestMode);

  useEffect(() => {
    if (DEV_SKIP_AUTH) {
      enterGuestMode();
      setInitializing(false);
      return;
    }

    if (!isFirebaseConfigured) {
      setInitializing(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) hydrateOnboarding(await loadOnboarding(user.uid));
      setInitializing(false);
    });

    return unsubscribe;
  }, [setUser, setInitializing, hydrateOnboarding, enterGuestMode]);
}
