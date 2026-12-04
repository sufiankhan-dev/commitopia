import { describe, expect, it } from "vitest";
import { buildContributionRange } from "@/lib/github/client";
import { createDemoCalendar, createDemoExperience } from "@/lib/demo";
import { weekdayOfKey } from "@/lib/dates";
import type { ContributionCalendar } from "@/types/contributions";

function withoutTimestamp(calendar: ContributionCalendar) {
  return {
    totalContributions: calendar.totalContributions,
    weeks: calendar.weeks,
    startDate: calendar.startDate,
    endDate: calendar.endDate,
    reportedTotalContributions: calendar.reportedTotalContributions,
  };
}

describe("GitHub contribution range", () => {
  it("builds 53 aligned weeks inside GitHub's one-year limit", () => {
    const now = new Date("2026-12-04T12:00:00.000Z");
    const range = buildContributionRange(now);

    expect(weekdayOfKey(range.startDate)).toBe(0);
    expect(weekdayOfKey(range.endDate)).toBe(6);

    const from = new Date(range.queryFrom).getTime();
    const to = new Date(range.queryTo).getTime();
    expect(to - from).toBeLessThan(366 * 86_400_000);
  });
});

describe("demo data", () => {
  const now = new Date("2026-12-04T12:00:00.000Z");

  it("is deterministic for a fixed date", () => {
    const first = createDemoCalendar(now);
    const second = createDemoCalendar(now);
    expect(withoutTimestamp(first)).toEqual(withoutTimestamp(second));
  });

  it("covers a complete 53 week calendar", () => {
    const calendar = createDemoCalendar(now);
    expect(calendar.weeks).toHaveLength(53);
    expect(calendar.weeks.flatMap((week) => week.days)).toHaveLength(371);
    expect(calendar.totalContributions).toBeGreaterThan(300);
  });

  it("produces a current streak and a 30+ day longest streak", () => {
    const experience = createDemoExperience(now);
    expect(experience.isDemo).toBe(true);
    expect(experience.source).toBe("demo");
    expect(experience.stats.currentStreak).toBeGreaterThan(0);
    expect(experience.stats.longestStreak).toBeGreaterThanOrEqual(30);
    expect(experience.achievements.filter((entry) => entry.unlocked).length).toBeGreaterThan(3);
  });
});
