import { describe, expect, it } from "vitest";
import {
  ACHIEVEMENTS,
  achievementRequirementLabel,
  type AchievementDefinition,
} from "@/lib/achievements/config";
import {
  achievementViews,
  evaluateAchievements,
  meetsRequirement,
} from "@/lib/achievements/evaluate";

const emptyMetrics = {
  totalContributions: 0,
  activeDays: 0,
  longestStreak: 0,
};

describe("achievements", () => {
  it("unlocks nothing for an empty history", () => {
    expect(evaluateAchievements(emptyMetrics)).toHaveLength(0);
  });

  it("unlocks First Brick on the first contribution", () => {
    const unlocked = evaluateAchievements({ ...emptyMetrics, totalContributions: 1 });
    expect(unlocked.map((entry) => entry.key)).toEqual(["first-brick"]);
  });

  it("evaluates each configured metric independently", () => {
    const metrics = { totalContributions: 100, activeDays: 30, longestStreak: 7 };
    const unlocked = evaluateAchievements(metrics).map((entry) => entry.key);

    expect(unlocked).toContain("getting-started");
    expect(unlocked).toContain("consistent-builder");
    expect(unlocked).toContain("city-planner");
    expect(unlocked).toContain("growing-city");
    expect(unlocked).not.toContain("urban-legend");
    expect(unlocked).not.toContain("master-builder");
  });

  it("treats a persisted unlock as unlocked even if metrics dipped", () => {
    const views = achievementViews(
      emptyMetrics,
      new Map([["first-brick", "2026-01-01T00:00:00.000Z"]]),
    );
    const firstBrick = views.find((view) => view.definition.key === "first-brick");

    expect(firstBrick?.unlocked).toBe(true);
    expect(firstBrick?.unlockedAt).toBe("2026-01-01T00:00:00.000Z");
  });

  it("describes requirements for the UI", () => {
    const definition = ACHIEVEMENTS.find((entry) => entry.key === "city-planner");
    expect(definition).toBeDefined();
    expect(achievementRequirementLabel(definition as AchievementDefinition)).toBe(
      "30 active days",
    );
  });

  it("checks threshold boundaries exactly", () => {
    const urbanLegend = ACHIEVEMENTS.find((entry) => entry.key === "urban-legend");
    if (!urbanLegend) throw new Error("urban-legend achievement is missing");

    expect(
      meetsRequirement(urbanLegend, { ...emptyMetrics, totalContributions: 499 }),
    ).toBe(false);
    expect(
      meetsRequirement(urbanLegend, { ...emptyMetrics, totalContributions: 500 }),
    ).toBe(true);
  });
});
