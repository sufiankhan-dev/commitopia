import type { ContributionCalendar } from "@/types/contributions";
import type { ProgressionSnapshot } from "@/types/city";
import { getLevelProgress } from "./levels";
import { calculateStreaks, flattenCalendarDays } from "./streaks";
import { calculateXp } from "./xp";

export function calculateProgression(calendar: ContributionCalendar): ProgressionSnapshot {
  const days = flattenCalendarDays(calendar).filter((day) => !day.isFuture);
  const streaks = calculateStreaks(days);
  const xp = calculateXp(calendar, streaks);
  const level = getLevelProgress(xp.totalXP);
  const totalContributions = days.reduce((sum, day) => sum + day.contributionCount, 0);

  return {
    totalXP: xp.totalXP,
    level: level.level,
    currentStreak: streaks.currentStreak,
    longestStreak: streaks.longestStreak,
    activeDays: streaks.activeDays,
    totalContributions,
    levelStartXP: level.levelStartXP,
    nextLevelXP: level.nextLevelXP,
    xpIntoLevel: level.xpIntoLevel,
    xpToNextLevel: level.xpToNextLevel,
    levelProgress: level.progress,
  };
}

export function xpBreakdown(calendar: ContributionCalendar) {
  const days = flattenCalendarDays(calendar).filter((day) => !day.isFuture);
  const streaks = calculateStreaks(days);
  return calculateXp(calendar, streaks);
}
