import { create } from 'zustand';
import { signOut as firebaseSignOut, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase/client';
import type { ExperienceLevel, RunnerGoal } from '@/types/models';
import { saveOnboarding, type OnboardingRecord } from './onboardingPersistence';

interface AuthState {
  user: User | null;
  guestMode: boolean;
  initializing: boolean;
  hasOnboarded: boolean;
  goal: RunnerGoal | null;
  experienceLevel: ExperienceLevel | null;
  isAuthenticated: () => boolean;
  setUser: (user: User | null) => void;
  setInitializing: (initializing: boolean) => void;
  hydrateOnboarding: (record: OnboardingRecord) => void;
  setGoal: (goal: RunnerGoal) => void;
  setExperienceLevel: (level: ExperienceLevel) => void;
  completeOnboarding: () => void;
  enterGuestMode: () => void;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  guestMode: false,
  initializing: true,
  hasOnboarded: false,
  goal: null,
  experienceLevel: null,

  isAuthenticated: () => Boolean(get().user) || get().guestMode,

  setUser: (user) => set({ user }),
  setInitializing: (initializing) => set({ initializing }),
  hydrateOnboarding: (record) => set({ hasOnboarded: record.hasOnboarded, goal: record.goal }),
  setGoal: (goal) => set({ goal }),
  setExperienceLevel: (experienceLevel) => set({ experienceLevel }),
  enterGuestMode: () => set({ guestMode: true }),

  completeOnboarding: () => {
    set({ hasOnboarded: true });
    const userId = get().user?.uid;
    if (userId) void saveOnboarding(userId, { hasOnboarded: true, goal: get().goal });
  },

  signOut: async () => {
    await firebaseSignOut(auth);
    set({ user: null, guestMode: false, hasOnboarded: false, goal: null, experienceLevel: null });
  },
}));
