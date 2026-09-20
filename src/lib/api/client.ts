import {
  ACHIEVEMENTS,
  CLUBS,
  CREW_BATTLE,
  CURRENT_USER,
  GETTING_STARTED_TIPS,
  LEADERBOARDS,
  LOOT_BOXES,
  MILESTONE_FEED,
  RECENT_RUNS,
} from '@/lib/mock/data';
import type { CrewBattle, LeaderboardEntry } from '@/types/models';

/**
 * API facade. Every method here is a 1:1 stand-in for a real network call —
 * swap the body for `fetch(\`${API_BASE}/...\`)` to go live; signatures stay put.
 */
const LATENCY_MS = 250;

function delay<T>(value: T, ms = LATENCY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export type LeaderboardTier = 'CREW' | 'CLUB' | 'CITY' | 'METRO';

export const api = {
  getCurrentUser: () => delay(CURRENT_USER),
  getRecentRuns: () => delay(RECENT_RUNS),
  getGettingStartedTips: () => delay(GETTING_STARTED_TIPS),
  getMilestoneFeed: () => delay(MILESTONE_FEED),
  getClubs: () => delay(CLUBS),
  getAchievements: () => delay(ACHIEVEMENTS),
  getLootBoxes: () => delay(LOOT_BOXES),

  getCrewBattle: (): Promise<CrewBattle> => delay(CREW_BATTLE),

  getLeaderboard: (tier: LeaderboardTier): Promise<LeaderboardEntry[]> => delay(LEADERBOARDS[tier]),

  claimLoot: (lootId: string) => delay({ ok: true, lootId }),

  submitRun: (distanceMeters: number, durationSec: number) =>
    delay({
      ok: true,
      points: Math.round(distanceMeters / 100),
      run: {
        id: `run-${Date.now()}`,
        distanceMeters,
        durationSec,
        avgPaceSecPerKm: durationSec / (distanceMeters / 1000),
        points: Math.round(distanceMeters / 100),
        startedAt: new Date().toISOString(),
      },
    }),
};
