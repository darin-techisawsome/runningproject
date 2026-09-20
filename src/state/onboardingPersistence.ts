import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RunnerGoal } from '@/types/models';

export type OnboardingRecord = { hasOnboarded: boolean; goal: RunnerGoal | null };

const key = (userId: string) => `crewrun:onboarding:${userId}`;

export async function loadOnboarding(userId: string): Promise<OnboardingRecord> {
  const raw = await AsyncStorage.getItem(key(userId));
  if (!raw) return { hasOnboarded: false, goal: null };
  try {
    return JSON.parse(raw) as OnboardingRecord;
  } catch {
    return { hasOnboarded: false, goal: null };
  }
}

export async function saveOnboarding(userId: string, record: OnboardingRecord): Promise<void> {
  await AsyncStorage.setItem(key(userId), JSON.stringify(record));
}
