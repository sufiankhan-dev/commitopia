/** UTC-safe date helpers shared across server and client code. */

const DAY_MS = 86_400_000;

export function parseDateKey(dateKey: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) {
    throw new Error(`Invalid date key: ${dateKey}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  // Date.UTC rolls impossible dates over (2024-02-31 becomes March 2). Reject
  // them instead so a bad key can never silently shift the city grid.
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`Invalid date key: ${dateKey}`);
  }

  return date;
}

export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function startOfUTCDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

export function addDaysToKey(dateKey: string, days: number): string {
  return toDateKey(addDays(parseDateKey(dateKey), days));
}

export function weekdayOfKey(dateKey: string): number {
  return parseDateKey(dateKey).getUTCDay();
}

/** Sunday that starts the UTC week containing `date`. */
export function startOfUTCWeek(date: Date): Date {
  const day = startOfUTCDay(date);
  return addDays(day, -day.getUTCDay());
}

export function daysBetween(startKey: string, endKey: string): number {
  return Math.round((parseDateKey(endKey).getTime() - parseDateKey(startKey).getTime()) / DAY_MS);
}

/**
 * Enumerates every date key between two inclusive dates, in chronological
 * order. Guards against absurd ranges.
 */
export function eachDateKey(startKey: string, endKey: string): string[] {
  const total = daysBetween(startKey, endKey);
  if (total < 0) return [];
  if (total > 1000) {
    throw new Error("Date range is too large");
  }
  const start = parseDateKey(startKey);
  return Array.from({ length: total + 1 }, (_, index) => toDateKey(addDays(start, index)));
}

export function formatDateLong(dateKey: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseDateKey(dateKey));
}

export function formatDateShort(dateKey: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseDateKey(dateKey));
}

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
