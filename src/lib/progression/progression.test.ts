import { describe, expect, it } from "vitest";
import { calculateXp } from "@/lib/progression/xp";
import { calculateStreaks } from "@/lib/progression/streaks";
import {
  LEVEL_RULES,
  getLevelProgress,
  levelForXp,
  xpForLevel,
} from "@/lib/progression/levels";
import { calculateProgression } from "@/lib/progression";
import { addDays, startOfUTCDay, toDateKey } from "@/lib/dates";
import type { ContributionCalendar, ContributionDay } from "@/types/contributions";

function makeCalendar(days: ContributionDay[]): ContributionCalendar {
  const weeks: ContributionCalendar["weeks"] = [];
  for (let index = 0; index < days.length; index += 7) {
    weeks.push({ days: days.slice(index, index + 7) });
  }
  return {
    totalContributions: days.reduce((sum, day) => sum + day.contributionCount, 0),
    weeks,
    startDate: days[0]?.date ?? "",
    endDate: days[days.length - 1]?.date ?? "",
  };
}

function sequence(
  startKey: string,
  counts: number[],
  options: { futureFromIndex?: number } = {},
): ContributionDay[] {
  return counts.map((count, index) => {
    const day: ContributionDay = {
      date: toDateKey(addDays(new Date(`${startKey}T00:00:00.000Z`), index)),
      contributionCount: count,
      weekday: index % 7,
    };
    if (options.futureFromIndex !== undefined && index >= options.futureFromIndex) {
      day.isFuture = true;
    }
    return day;
  });
}

describe("streaks", () => {
  it("counts a current streak ending yesterday when today is empty", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");
    const days = sequence("2026-01-01", [1, 1, 1, 1, 1, 1, 1, 1, 1]);
    const streaks = calculateStreaks(days, now);

    expect(streaks.currentStreak).toBe(9);
    expect(streaks.longestStreak).toBe(9);
    expect(streaks.activeDays).toBe(9);
  });

  it("breaks the current streak after a full rest day", () => {
    const now = new Date("2026-01-05T12:00:00.000Z");
    const days = sequence("2026-01-01", [1, 0, 1, 0, 0]);
    const streaks = calculateStreaks(days, now);

    expect(streaks.currentStreak).toBe(0);
    expect(streaks.longestStreak).toBe(1);
    expect(streaks.activeDays).toBe(2);
  });

  it("ignores future days completely", () => {
    const now = new Date("2026-01-03T12:00:00.000Z");
    const days = sequence("2026-01-01", [1, 1, 1, 1, 1], { futureFromIndex: 3 });
    const streaks = calculateStreaks(days, now);

    expect(streaks.currentStreak).toBe(3);
    expect(streaks.activeDays).toBe(3);
  });
});

describe("XP", () => {
  it("awards contribution, active day and streak bonuses", () => {
    const days = sequence("2026-01-01", [1, 1, 1, 1, 1, 1, 1]);
    const calendar = makeCalendar(days);
    const streaks = calculateStreaks(days, new Date("2026-01-07T12:00:00.000Z"));
    const xp = calculateXp(calendar, streaks);

    expect(xp.contributionXP).toBe(70);
    expect(xp.activeDayXP).toBe(35);
    expect(xp.streakBonuses.map((bonus) => bonus.label)).toEqual(["7-day streak"]);
    expect(xp.totalXP).toBe(155);
  });

  it("adds the 30 day bonus for long streaks", () => {
    const days = sequence(
      "2026-01-01",
      Array.from({ length: 30 }, () => 2),
    );
    const calendar = makeCalendar(days);
    const streaks = calculateStreaks(days, new Date("2026-01-30T12:00:00.000Z"));
    const xp = calculateXp(calendar, streaks);

    expect(xp.totalXP).toBe(600 + 150 + 50 + 250);
  });

  it("does not award XP for future days", () => {
    const days = sequence("2026-01-01", [3, 3, 3, 3], { futureFromIndex: 2 });
    const calendar = makeCalendar(days);
    const streaks = calculateStreaks(days, new Date("2026-01-03T12:00:00.000Z"));
    const xp = calculateXp(calendar, streaks);

    expect(xp.contributionXP).toBe(60);
    expect(xp.activeDayXP).toBe(10);
  });
});

describe("levels", () => {
  it("uses a quadratic threshold curve", () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(200);
    expect(xpForLevel(3)).toBe(800);
    expect(xpForLevel(4)).toBe(1800);
  });

  it("maps XP to the correct level and progress", () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(199)).toBe(1);
    expect(levelForXp(200)).toBe(2);
    expect(levelForXp(799)).toBe(2);
    expect(levelForXp(800)).toBe(3);

    const progress = getLevelProgress(500);
    expect(progress.level).toBe(2);
    expect(progress.levelStartXP).toBe(200);
    expect(progress.nextLevelXP).toBe(800);
    expect(progress.xpIntoLevel).toBe(300);
    expect(progress.xpToNextLevel).toBe(300);
    expect(progress.progress).toBeCloseTo(0.5);
  });

  it("treats the maximum level as complete instead of pointing past it", () => {
    const maxLevelXP = xpForLevel(LEVEL_RULES.maxLevel);
    const progress = getLevelProgress(maxLevelXP + 10_000);

    expect(progress.level).toBe(LEVEL_RULES.maxLevel);
    expect(progress.progress).toBe(1);
    expect(progress.xpToNextLevel).toBe(0);
    expect(progress.nextLevelXP).toBeLessThanOrEqual(maxLevelXP + 10_000);
  });
});

describe("calculateProgression", () => {
  it("summarizes a calendar ending today", () => {
    const today = startOfUTCDay(new Date());
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = toDateKey(addDays(today, index - 6));
      return { date, contributionCount: 2, weekday: new Date(`${date}T00:00:00Z`).getUTCDay() };
    });
    const snapshot = calculateProgression(makeCalendar(days));

    expect(snapshot.currentStreak).toBe(7);
    expect(snapshot.longestStreak).toBe(7);
    expect(snapshot.activeDays).toBe(7);
    expect(snapshot.totalContributions).toBe(14);
    expect(snapshot.totalXP).toBe(140 + 35 + 50);
    expect(snapshot.level).toBe(2);
  });
});
