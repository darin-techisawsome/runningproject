export type RunnerGoal = 'COMPETITIVE' | 'SOCIAL' | 'RESTARTING';
export type ExperienceLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'ELITE';
export type CrewRole = 'CAPTAIN' | 'PACER' | 'WILDCARD';
export type ClubRole = 'LEADER' | 'COORDINATOR' | 'MEMBER';
export type ClubType = 'CITY_CHAPTER' | 'UNIVERSITY' | 'HIGH_SCHOOL' | 'TRAIL' | 'SOCIAL' | 'PARK' | 'GENERIC';
export type LootType = 'COSMETIC' | 'XP_BOOST' | 'CHALLENGE_TOKEN';
export type LootRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
export type AchievementCategory = 'SOCIAL' | 'DISTANCE' | 'CONSISTENCY' | 'CLUB';
export type RegionType = 'NEIGHBORHOOD' | 'CITY' | 'METRO' | 'STATE' | 'COUNTRY';

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  primaryGoal: RunnerGoal;
  experienceLevel: ExperienceLevel;
  totalXp: number;
  level: number;
  lifetimeMeters: number;
  homeRegionId?: string;
}

export interface Region {
  id: string;
  name: string;
  type: RegionType;
  parentId?: string;
}

export interface Club {
  id: string;
  name: string;
  slug: string;
  description?: string;
  type: ClubType;
  regionId: string;
  cumulativeMeters: number;
  cumulativeXp: number;
  memberCount: number;
}

export interface Crew {
  id: string;
  name: string;
  clubId: string;
  emblemUrl?: string;
  maxSize: number;
}

export interface CrewMemberStat {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  role: CrewRole;
  meters: number;
}

export interface CrewBattle {
  id: string;
  challengeId: string;
  crew: Crew;
  members: CrewMemberStat[];
  pooledMeters: number;
  goalMeters: number;
  rank: number;
  totalCrews: number;
  endsAt: string;
}

export interface LootBox {
  id: string;
  type: LootType;
  rarity: LootRarity;
  distanceMeters: number;
  expiresAt: string;
  benefitsClubId?: string;
  /** Real-world position, for map placement and live proximity checks. Optional — server may omit until a coordinate is assigned. */
  latitude?: number;
  longitude?: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  meters: number;
  points: number;
  rank: number;
  isSelf?: boolean;
}

export interface Achievement {
  id: string;
  key: string;
  category: AchievementCategory;
  title: string;
  description: string;
  progress: number; // 0..1
  awardedAt?: string;
}

export interface MilestoneEvent {
  id: string;
  type: 'MILESTONE' | 'SYSTEM';
  body: string;
  createdAt: string;
}

export interface RunSummary {
  id: string;
  distanceMeters: number;
  durationSec: number;
  avgPaceSecPerKm: number;
  points: number;
  startedAt: string;
}
