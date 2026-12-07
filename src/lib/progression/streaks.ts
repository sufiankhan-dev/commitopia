import { addDaysToKey, toDateKey } from "@/lib/dates";
import type { ContributionDay } from "@/types/contributions";

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
}

export function flattenCalendarDays(calendar: {
  weeks: { days: ContributionDay[] }[];
}): ContributionDay[] {
  return calendar.weeks.flatMap((week) => week.days).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Days that may award XP or count towards a streak: past or present, never
 * future. Checking the date as well as the flag keeps stats correct even if a
 * calendar was cached before its future days became past.
 */
export function eligibleDays(
  calendar: { weeks: { days: ContributionDay[] }[] },
  now: Date = new Date(),
): ContributionDay[] {
  const todayKey = toDateKey(now);
  return flattenCalendarDays(calendar).filter(
    (day) => !day.isFuture && day.date <= todayKey,
  );
}

/**
 * Consecutive active days ending today (or yesterday when today is still
 * empty). Future days are always ignored.
 */
export function calculateStreaks(
  days: ContributionDay[],
  now: Date = new Date(),
): StreakSummary {
  const todayKey = toDateKey(now);
  const eligible = days
    .filter((day) => !day.isFuture && day.date <= todayKey)
    .sort((a, b) => a.date.localeCompare(b.date));

  const activeDays = eligible.filter((day) => day.contributionCount > 0).length;

  const activeByDate = new Map(
    eligible.filter((day) => day.contributionCount > 0).map((day) => [day.date, true]),
  );

  let longestStreak = 0;
  let run = 0;
  let previousKey: string | null = null;
  for (const day of eligible) {
    if (day.contributionCount <= 0) {
      run = 0;
      previousKey = day.date;
      continue;
    }
    run = previousKey !== null && addDaysToKey(previousKey, 1) === day.date ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
    previousKey = day.date;
  }

  if (eligible.length === 0) {
    return { currentStreak: 0, longestStreak: 0, activeDays };
  }

  const latestKey = eligible[eligible.length - 1]?.date ?? todayKey;
  let cursor = latestKey;

  // If today is not active (or absent), a user's streak is still alive until
  // the end of the day. Start counting from yesterday instead.
  if (!activeByDate.has(cursor)) {
    cursor = addDaysToKey(latestKey, -1);
    // Do not count a streak that has already lapsed.
    if (!activeByDate.has(cursor)) {
      return { currentStreak: 0, longestStreak, activeDays };
    }
  }

  let currentStreak = 0;
  while (activeByDate.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysToKey(cursor, -1);
  }

  return { currentStreak, longestStreak, activeDays };
}
