import type {
  Achievement,
  Club,
  Crew,
  CrewBattle,
  LeaderboardEntry,
  LootBox,
  MilestoneEvent,
  Region,
  RunSummary,
  User,
} from '@/types/models';

export const CURRENT_USER: User = {
  id: 'u-1',
  username: 'amwang',
  displayName: 'Alex Wang',
  primaryGoal: 'SOCIAL',
  experienceLevel: 'INTERMEDIATE',
  totalXp: 4280,
  level: 7,
  lifetimeMeters: 312_400,
  homeRegionId: 'r-sf',
};

export const REGIONS: Region[] = [
  { id: 'r-mission', name: 'Mission District', type: 'NEIGHBORHOOD', parentId: 'r-sf' },
  { id: 'r-sf', name: 'San Francisco', type: 'CITY', parentId: 'r-bayarea' },
  { id: 'r-bayarea', name: 'Bay Area', type: 'METRO', parentId: 'r-ca' },
  { id: 'r-ca', name: 'California', type: 'STATE', parentId: 'r-usa' },
  { id: 'r-usa', name: 'USA', type: 'COUNTRY' },
];

export const CLUBS: Club[] = [
  {
    id: 'c-mission-runners',
    name: 'Mission District Runners',
    slug: 'mission-runners',
    description: 'Chill neighborhood crew — social pace, big heart.',
    type: 'CITY_CHAPTER',
    regionId: 'r-mission',
    cumulativeMeters: 812_000,
    cumulativeXp: 154_000,
    memberCount: 86,
  },
  {
    id: 'c-sf-trail',
    name: 'SF Trailblazers',
    slug: 'sf-trailblazers',
    description: 'Trail-first, views-always.',
    type: 'TRAIL',
    regionId: 'r-sf',
    cumulativeMeters: 1_240_000,
    cumulativeXp: 220_000,
    memberCount: 143,
  },
];

export const CREW: Crew = {
  id: 'crew-1',
  name: 'Fog Chasers',
  clubId: 'c-mission-runners',
  maxSize: 8,
};

export const CREW_BATTLE: CrewBattle = {
  id: 'battle-1',
  challengeId: 'challenge-weekly-23',
  crew: CREW,
  pooledMeters: 61_200,
  goalMeters: 100_000,
  rank: 2,
  totalCrews: 14,
  endsAt: new Date(Date.now() + 1000 * 60 * 60 * 36).toISOString(),
  members: [
    { userId: 'u-2', displayName: 'Jamie Ortiz', role: 'CAPTAIN', meters: 18_400 },
    { userId: 'u-1', displayName: 'Alex Wang', role: 'PACER', meters: 14_900 },
    { userId: 'u-3', displayName: 'Priya Nair', role: 'PACER', meters: 12_100 },
    { userId: 'u-4', displayName: 'Sam Okafor', role: 'WILDCARD', meters: 9_300 },
    { userId: 'u-5', displayName: 'Devon Cruz', role: 'WILDCARD', meters: 6_500 },
  ],
};

// Mission District, SF anchor (~37.7599, -122.4148) — mock coordinates only, real drops come from the backend.
export const LOOT_BOXES: LootBox[] = [
  { id: 'loot-1', type: 'XP_BOOST', rarity: 'RARE', distanceMeters: 180, latitude: 37.7614, longitude: -122.4148, expiresAt: new Date(Date.now() + 1000 * 60 * 40).toISOString() },
  { id: 'loot-2', type: 'COSMETIC', rarity: 'EPIC', distanceMeters: 620, latitude: 37.7599, longitude: -122.4074, expiresAt: new Date(Date.now() + 1000 * 60 * 90).toISOString() },
  { id: 'loot-3', type: 'CHALLENGE_TOKEN', rarity: 'COMMON', distanceMeters: 45, latitude: 37.7603, longitude: -122.4150, expiresAt: new Date(Date.now() + 1000 * 60 * 20).toISOString() },
  { id: 'loot-4', type: 'XP_BOOST', rarity: 'LEGENDARY', distanceMeters: 1450, latitude: 37.7715, longitude: -122.4148, expiresAt: new Date(Date.now() + 1000 * 60 * 180).toISOString(), benefitsClubId: 'c-mission-runners' },
];

function leaderboard(names: string[], base: number, selfIndex = -1): LeaderboardEntry[] {
  return names
    .map((name, i) => ({
      id: `lb-${name}`,
      name,
      meters: base - i * (base * 0.06),
      points: Math.round((base - i * (base * 0.06)) / 10),
      rank: i + 1,
      isSelf: i === selfIndex,
    }))
    .sort((a, b) => b.meters - a.meters)
    .map((e, i) => ({ ...e, rank: i + 1 }));
}

export const LEADERBOARDS = {
  CREW: leaderboard(['Fog Chasers', 'Sunset Sprinters', 'Bernal Hillers', 'Presidio Pack', 'Dogpatch Dash'], 61_200, 0),
  CLUB: leaderboard(['Mission District Runners', 'SF Trailblazers', 'Richmond Roadrunners', 'SoMa Striders'], 812_000, 0),
  CITY: leaderboard(['San Francisco', 'Oakland', 'San Jose', 'Berkeley'], 4_100_000, 0),
  METRO: leaderboard(['Bay Area', 'LA Metro', 'Seattle Metro', 'NYC Metro'], 18_400_000, 0),
};

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'a-1', key: 'FIRST_50K_WEEK', category: 'DISTANCE', title: 'First 50K Week', description: 'Run 50km in a single week.', progress: 1, awardedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString() },
  { id: 'a-2', key: '5_CONNECTIONS', category: 'SOCIAL', title: 'Making Friends', description: 'Connect with 5 other runners.', progress: 0.6 },
  { id: 'a-3', key: 'STREAK_14', category: 'CONSISTENCY', title: 'Two-Week Streak', description: 'Run at least 3x/week for 2 weeks straight.', progress: 0.85 },
  { id: 'a-4', key: 'CLUB_1000_MILES', category: 'CLUB', title: 'Club Milestone: 1,000 Miles', description: "Contribute to your club's cumulative 1,000 miles.", progress: 0.81 },
];

export const MILESTONE_FEED: MilestoneEvent[] = [
  { id: 'm-1', type: 'MILESTONE', body: 'Jamie Ortiz just hit 50km this week! 🔥', createdAt: new Date(Date.now() - 1000 * 60 * 22).toISOString() },
  { id: 'm-2', type: 'SYSTEM', body: 'Weekly Crew Battle resets in 1 day 12 hours.', createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
  { id: 'm-3', type: 'MILESTONE', body: 'Mission District Runners crossed 800,000 cumulative km!', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() },
];

export const RECENT_RUNS: RunSummary[] = [
  { id: 'run-1', distanceMeters: 6200, durationSec: 1860, avgPaceSecPerKm: 300, points: 62, startedAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString() },
  { id: 'run-2', distanceMeters: 3400, durationSec: 1120, avgPaceSecPerKm: 329, points: 34, startedAt: new Date(Date.now() - 1000 * 60 * 60 * 44).toISOString() },
];

export const GETTING_STARTED_TIPS = [
  'Aim for 3 easy runs this week before adding any speed work.',
  'Negative-split your next run: second half faster than the first.',
  "Loot drops near you refresh every few hours — check the map before you head out.",
];
