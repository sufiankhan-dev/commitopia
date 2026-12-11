import { describe, expect, it } from "vitest";
import {
  normalizeContributionCalendar,
  reconcileFutureDays,
} from "@/lib/contributions/normalize";
import { weekdayOfKey } from "@/lib/dates";
import type { ContributionCalendar } from "@/types/contributions";

describe("normalizeContributionCalendar", () => {
  const now = new Date("2024-02-29T12:00:00.000Z");
  const range = { startDate: "2024-02-25", endDate: "2024-03-02" };

  it("builds a complete Sunday-to-Saturday grid and fills missing days", () => {
    const calendar = normalizeContributionCalendar(
      {
        totalContributions: 5,
        weeks: [
          {
            days: [
              { date: "2024-02-25", contributionCount: 3, weekday: 0 },
              { date: "2024-02-26", contributionCount: 2, weekday: 1 },
            ],
          },
        ],
      },
      { now, range },
    );

    expect(calendar.weeks).toHaveLength(1);
    expect(calendar.weeks[0]?.days).toHaveLength(7);
    expect(calendar.startDate).toBe("2024-02-25");
    expect(calendar.endDate).toBe("2024-03-02");
    expect(calendar.totalContributions).toBe(5);

    const dates = calendar.weeks[0]?.days.map((day) => day.date);
    expect(dates).toEqual([
      "2024-02-25",
      "2024-02-26",
      "2024-02-27",
      "2024-02-28",
      "2024-02-29",
      "2024-03-01",
      "2024-03-02",
    ]);

    const leapDay = calendar.weeks[0]?.days.find((day) => day.date === "2024-02-29");
    expect(leapDay?.contributionCount).toBe(0);
    expect(leapDay?.isFuture).toBeUndefined();

    const marchFirst = calendar.weeks[0]?.days.find((day) => day.date === "2024-03-01");
    expect(marchFirst?.isFuture).toBe(true);
  });

  it("derives an empty calendar's range from the injected clock", () => {
    const clock = new Date("2024-02-29T12:00:00.000Z");
    const calendar = normalizeContributionCalendar(
      { totalContributions: 0, weeks: [] },
      { now: clock },
    );

    expect(calendar.startDate).toBe("2023-02-26");
    expect(calendar.endDate).toBe("2024-03-02");

    const marchFirst = calendar.weeks
      .flatMap((week) => week.days)
      .find((day) => day.date === "2024-03-01");
    expect(marchFirst?.isFuture).toBe(true);
  });

  it("aligns arbitrary ranges to full weeks", () => {
    const calendar = normalizeContributionCalendar(
      { totalContributions: 0, weeks: [] },
      { now, range: { startDate: "2024-02-27", endDate: "2024-02-28" } },
    );

    expect(calendar.startDate).toBe("2024-02-25");
    expect(calendar.endDate).toBe("2024-03-02");
    expect(calendar.weeks[0]?.days.every((day) => weekdayOfKey(day.date) >= 0)).toBe(true);
  });

  it("keeps the highest duplicate count for the same date", () => {
    const calendar = normalizeContributionCalendar(
      {
        totalContributions: 9,
        weeks: [
          {
            days: [
              { date: "2024-02-25", contributionCount: 2, weekday: 0 },
              { date: "2024-02-25", contributionCount: 7, weekday: 0 },
            ],
          },
        ],
      },
      { now, range },
    );

    expect(calendar.weeks[0]?.days[0]?.contributionCount).toBe(7);
  });

  it("rejects absurd ranges", () => {
    expect(() =>
      normalizeContributionCalendar(
        { totalContributions: 0, weeks: [] },
        { now, range: { startDate: "2020-01-01", endDate: "2026-01-01" } },
      ),
    ).toThrow(/too large/i);
  });
});

describe("reconcileFutureDays", () => {
  const calendar: ContributionCalendar = {
    totalContributions: 4,
    startDate: "2024-02-25",
    endDate: "2024-03-02",
    fetchedAt: "2024-02-25T00:00:00.000Z",
    weeks: [
      {
        days: [
          { date: "2024-02-25", contributionCount: 1, weekday: 0 },
          { date: "2024-02-26", contributionCount: 2, weekday: 1 },
          { date: "2024-02-27", contributionCount: 0, weekday: 2, isFuture: true },
          { date: "2024-02-28", contributionCount: 1, weekday: 3, isFuture: true },
          { date: "2024-02-29", contributionCount: 0, weekday: 4 },
          { date: "2024-03-01", contributionCount: 0, weekday: 5 },
          { date: "2024-03-02", contributionCount: 0, weekday: 6 },
        ],
      },
    ],
  };

  it("clears stale future flags once the date has passed", () => {
    const reconciled = reconcileFutureDays(calendar, new Date("2024-03-01T10:00:00.000Z"));
    const days = reconciled.weeks[0]?.days ?? [];

    expect(days.find((day) => day.date === "2024-02-27")?.isFuture).toBeUndefined();
    expect(days.find((day) => day.date === "2024-02-28")?.isFuture).toBeUndefined();
    expect(days.find((day) => day.date === "2024-02-28")?.contributionCount).toBe(1);
    expect(days.find((day) => day.date === "2024-03-02")?.isFuture).toBe(true);
  });

  it("marks newly future days and leaves current flags untouched", () => {
    const reconciled = reconcileFutureDays(calendar, new Date("2024-02-26T10:00:00.000Z"));
    const days = reconciled.weeks[0]?.days ?? [];

    expect(days.find((day) => day.date === "2024-02-27")?.isFuture).toBe(true);
    expect(days.find((day) => day.date === "2024-02-26")?.isFuture).toBeUndefined();
  });

  it("returns the same object when nothing changed", () => {
    const reconciled = reconcileFutureDays(calendar, new Date("2024-03-03T00:00:00.000Z"));
    const again = reconcileFutureDays(reconciled, new Date("2024-03-04T00:00:00.000Z"));
    expect(again).toBe(reconciled);
  });
});
