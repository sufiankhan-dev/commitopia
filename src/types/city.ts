import type { ContributionCalendar } from "@/types/contributions";
import type { AchievementDefinition } from "@/lib/achievements/config";

export interface ProgressionSnapshot {
  totalXP: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  totalContributions: number;
  levelStartXP: number;
  nextLevelXP: number;
  xpIntoLevel: number;
  xpToNextLevel: number;
  levelProgress: number;
}

export interface XpBreakdown {
  contributionXP: number;
  activeDayXP: number;
  streakBonuses: { label: string; xp: number }[];
  totalXP: number;
}

export interface AchievementView {
  definition: AchievementDefinition;
  unlockedAt: string | null;
  unlocked: boolean;
  requirementLabel: string;
}

export interface CitySettings {
  id: string;
  name: string;
  username: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  publicUrl: string;
}

export interface CityExperienceData {
  source: "github" | "cache" | "demo";
  isDemo: boolean;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  city: CitySettings;
  calendar: ContributionCalendar;
  stats: ProgressionSnapshot;
  achievements: AchievementView[];
  warning: string | null;
  warningCode: string | null;
}

export interface PublicCityData {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  level: number;
  totalXP: number;
  totalContributions: number;
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  cityName: string;
  calendar: ContributionCalendar;
  achievements: AchievementView[];
  stats: ProgressionSnapshot;
  isDemo: boolean;
}
