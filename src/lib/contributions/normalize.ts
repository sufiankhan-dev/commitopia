import { addDaysToKey, daysBetween, eachDateKey, toDateKey, weekdayOfKey } from "@/lib/dates";
import type { ContributionCalendar, ContributionDay } from "@/types/contributions";

/** A single GitHub contribution day before normalization. */
export interface RawContributionDay {
  date: string;
  contributionCount: number;
  weekday: number;
}

export interface RawContributionWeek {
  days: RawContributionDay[];
}

export interface RawContributionCalendar {
  totalContributions: number;
  weeks: RawContributionWeek[];
}

export interface ContributionRange {
  /** Sunday that starts the first column. */
  startDate: string;
  /** Saturday that ends the last column (may be in the future). */
  endDate: string;
}

export interface NormalizeOptions {
  /** Used to decide which padded days are in the future. Defaults to now. */
  now?: Date;
  /** Explicit calendar range. Defaults to the supplied data's min/max week. */
  range?: ContributionRange;
}

/**
 * Turns the raw GitHub calendar into a complete, chronologically ordered
 * 7-row grid.
 *
 * GitHub can omit days from the first/last week of a range. Commitopia needs a
 * rectangular city where every calendar date exists exactly once, so we:
 *  - build a date -> count map from the API payload,
 *  - enumerate every date in the requested range in UTC,
 *  - fill absent days with a zero count,
 *  - mark days after today as future (never XP / streak eligible),
 *  - group into weeks that always start on Sunday.
 */
export function normalizeContributionCalendar(
  raw: RawContributionCalendar,
  options: NormalizeOptions = {},
): ContributionCalendar {
  const now = options.now ?? new Date();
  const range = alignRange(options.range ?? deriveRange(raw, now));

  const apiDays = new Map<string, RawContributionDay>();
  for (const week of raw.weeks) {
    for (const day of week.days) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day.date)) continue;
      const count = Number.isFinite(day.contributionCount)
        ? Math.max(0, Math.floor(day.contributionCount))
        : 0;
      const existing = apiDays.get(day.date);
      if (!existing || count > existing.contributionCount) {
        apiDays.set(day.date, { ...day, contributionCount: count });
      }
    }
  }

  const todayKey = now.toISOString().slice(0, 10);
  const dateKeys = eachDateKey(range.startDate, range.endDate);
  const days: ContributionDay[] = [];
  let countedContributions = 0;

  for (const date of dateKeys) {
    const apiDay = apiDays.get(date);
    const count = apiDay?.contributionCount ?? 0;
    const weekday = weekdayOfKey(date);
    const isFuture = date > todayKey;
    if (!isFuture) countedContributions += count;

    const day: ContributionDay = {
      date,
      contributionCount: count,
      weekday,
    };
    if (isFuture) day.isFuture = true;
    days.push(day);
  }

  const weeks: ContributionCalendar["weeks"] = [];
  for (let index = 0; index < days.length; index += 7) {
    const weekDays = days.slice(index, index + 7);
    if (weekDays.length > 0) {
      weeks.push({ days: weekDays });
    }
  }

  return {
    totalContributions: countedContributions,
    weeks,
    startDate: range.startDate,
    endDate: range.endDate,
    fetchedAt: new Date().toISOString(),
    reportedTotalContributions: raw.totalContributions,
  };
}

/**
 * A cached calendar keeps the `isFuture` flags it was created with. Once those
 * dates become past, the flags are stale: days would stay excluded from XP and
 * streaks, and the city would keep rendering them as empty future plots.
 *
 * Recompute the flags against the current UTC date whenever cached data is
 * read. Contribution counts are deliberately left untouched; they still
 * represent the last successful GitHub sync.
 */
export function reconcileFutureDays(
  calendar: ContributionCalendar,
  now: Date = new Date(),
): ContributionCalendar {
  const todayKey = toDateKey(now);
  let changed = false;

  const weeks: ContributionCalendar["weeks"] = calendar.weeks.map((week) => ({
    days: week.days.map((day) => {
      const shouldBeFuture = day.date > todayKey;
      if (Boolean(day.isFuture) === shouldBeFuture) return day;

      changed = true;
      if (shouldBeFuture) {
        return { ...day, isFuture: true };
      }
      return {
        date: day.date,
        contributionCount: day.contributionCount,
        weekday: day.weekday,
      };
    }),
  }));

  return changed ? { ...calendar, weeks } : calendar;
}

function alignRange(range: ContributionRange): ContributionRange {
  if (daysBetween(range.startDate, range.endDate) > 800) {
    throw new Error("Contribution range is too large");
  }
  let startDate = range.startDate;
  while (weekdayOfKey(startDate) !== 0) {
    startDate = addDaysToKey(startDate, -1);
  }
  let endDate = range.endDate;
  while (weekdayOfKey(endDate) !== 6) {
    endDate = addDaysToKey(endDate, 1);
  }
  return { startDate, endDate };
}

function deriveRange(raw: RawContributionCalendar, now: Date): ContributionRange {
  let min: string | null = null;
  let max: string | null = null;
  for (const week of raw.weeks) {
    for (const day of week.days) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day.date)) continue;
      if (min === null || day.date < min) min = day.date;
      if (max === null || day.date > max) max = day.date;
    }
  }
  if (min === null || max === null) {
    // No data at all: use a zero-filled year ending on the caller's today.
    const todayKey = toDateKey(now);
    return { startDate: addDaysToKey(todayKey, -364), endDate: todayKey };
  }
  return { startDate: min, endDate: max };
}
