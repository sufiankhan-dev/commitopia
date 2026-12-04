import "server-only";

import { addDays, startOfUTCDay, startOfUTCWeek, toDateKey, weekdayOfKey } from "@/lib/dates";
import { normalizeContributionCalendar } from "@/lib/contributions/normalize";
import { evaluateAchievements, achievementViews } from "@/lib/achievements/evaluate";
import { calculateProgression } from "@/lib/progression";
import type { CityExperienceData, PublicCityData } from "@/types/city";
import type { ContributionCalendar } from "@/types/contributions";
import { createDeterministicRandom } from "@/game/utils/deterministicRandom";

export const DEMO_USERNAME = "pixelpioneer";
const DEMO_DISPLAY_NAME = "Pixel Pioneer";

/**
 * Deterministic sample data. Every surface that renders this data is clearly
 * labelled as demo mode, and it is never mixed into a real GitHub account.
 *
 * The pattern is intentionally varied: weekend dips, a vacation gap, a long
 * streak and a recent active streak so every game system has something to show.
 */
export function createDemoCalendar(now: Date = new Date()): ContributionCalendar {
  const today = startOfUTCDay(now);
  const currentWeekStart = startOfUTCWeek(today);
  const start = addDays(currentWeekStart, -52 * 7);
  const startKey = toDateKey(start);

  const rawDays: {
    date: string;
    contributionCount: number;
    weekday: number;
  }[] = [];

  const totalDays = Math.round((today.getTime() - start.getTime()) / 86_400_000);

  for (let index = 0; index <= totalDays; index += 1) {
    const date = addDays(start, index);
    const dateKey = toDateKey(date);
    const weekday = date.getUTCDay();
    const random = createDeterministicRandom(`commitopia-demo:${dateKey}`);
    const roll = random();

    let count: number;

    if (index >= 150 && index <= 163) {
      // A two week break keeps the city visually interesting.
      count = 0;
    } else if (index >= 218 && index <= 249) {
      // A 32 day streak: unlocks the 7 day and 30 day milestones.
      count = 1 + Math.floor(random() * 4);
    } else if (index > totalDays - 12) {
      // Keep the current streak alive for the demo profile.
      count = 2 + Math.floor(random() * 5);
    } else if (weekday === 0 || weekday === 6) {
      count = roll < 0.42 ? 0 : 1 + Math.floor(random() * 2);
    } else {
      count = 1 + Math.floor(random() * 4);
      if (roll < 0.12) count = 0;
      if (roll > 0.94) count += 5 + Math.floor(random() * 7);
    }

    // Seasonal waves (52 week period) keep the skyline varied.
    const wave = Math.sin((index / 365) * Math.PI * 2);
    if (wave > 0.55 && count > 0 && weekday > 0 && weekday < 6) {
      count += 2;
    }

    rawDays.push({ date: dateKey, contributionCount: count, weekday });
  }

  return normalizeContributionCalendar(
    {
      totalContributions: rawDays.reduce((sum, day) => sum + day.contributionCount, 0),
      weeks: [{ days: rawDays }],
    },
    {
      now,
      range: { startDate: startKey, endDate: toDateKey(addDays(currentWeekStart, 6)) },
    },
  );
}

export function createDemoExperience(now: Date = new Date()): CityExperienceData {
  const calendar = createDemoCalendar(now);
  const stats = calculateProgression(calendar);
  const unlocked = evaluateAchievements(stats);
  const unlockedAt = new Map(
    unlocked.map((definition) => [definition.key, `${calendar.startDate}T12:00:00.000Z`]),
  );
  const achievements = achievementViews(stats, unlockedAt);

  return {
    source: "demo",
    isDemo: true,
    username: DEMO_USERNAME,
    displayName: DEMO_DISPLAY_NAME,
    avatarUrl: null,
    city: {
      id: "demo-city",
      name: "Demo District",
      username: DEMO_USERNAME,
      isPublic: true,
      createdAt: `${calendar.startDate}T00:00:00.000Z`,
      updatedAt: `${calendar.endDate}T00:00:00.000Z`,
      publicUrl: "/city/demo",
    },
    calendar,
    stats,
    achievements,
    warning: null,
    warningCode: null,
  };
}

export function createDemoPublicCity(now: Date = new Date()): PublicCityData {
  const experience = createDemoExperience(now);
  return {
    username: experience.username,
    displayName: experience.displayName,
    avatarUrl: experience.avatarUrl,
    level: experience.stats.level,
    totalXP: experience.stats.totalXP,
    totalContributions: experience.stats.totalContributions,
    currentStreak: experience.stats.currentStreak,
    longestStreak: experience.stats.longestStreak,
    activeDays: experience.stats.activeDays,
    cityName: experience.city.name,
    calendar: experience.calendar,
    achievements: experience.achievements,
    stats: experience.stats,
    isDemo: true,
  };
}

export function demoWeekdayLabel(date: string): string {
  return String(weekdayOfKey(date));
}
