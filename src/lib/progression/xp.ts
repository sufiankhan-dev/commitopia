import { XP_RULES } from "@/game/data/buildingRules";
import type { XpBreakdown } from "@/types/city";
import type { ContributionDay } from "@/types/contributions";
import { flattenCalendarDays, type StreakSummary } from "./streaks";

/**
 * XP is always *derived* from the calendar. Storing a running total that gets
 * incremented on each visit would double-count on refresh, so persistence
 * overwrites the derived values instead.
 */
export function calculateXp(
  calendar: { weeks: { days: ContributionDay[] }[] },
  streaks: StreakSummary,
): XpBreakdown {
  const days = flattenCalendarDays(calendar).filter((day) => !day.isFuture);
  const contributions = days.reduce((sum, day) => sum + day.contributionCount, 0);
  const activeDays = days.filter((day) => day.contributionCount > 0).length;

  const contributionXP = contributions * XP_RULES.perContribution;
  const activeDayXP = activeDays * XP_RULES.perActiveDay;

  const streakBonuses = XP_RULES.streakBonuses
    .filter((bonus) => streaks.longestStreak >= bonus.minStreak)
    .map((bonus) => ({ label: bonus.label, xp: bonus.xp }));

  const totalXP =
    contributionXP +
    activeDayXP +
    streakBonuses.reduce((sum, bonus) => sum + bonus.xp, 0);

  return { contributionXP, activeDayXP, streakBonuses, totalXP };
}
