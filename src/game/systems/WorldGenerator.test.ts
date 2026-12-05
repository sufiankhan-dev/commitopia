import { describe, expect, it } from "vitest";
import { normalizeContributionCalendar } from "@/lib/contributions/normalize";
import { generateCity } from "@/game/systems/WorldGenerator";
import { ruleForCount } from "@/game/data/buildingRules";

const now = new Date("2026-01-20T12:00:00.000Z");
const range = { startDate: "2026-01-04", endDate: "2026-01-17" };

function createCalendar() {
  return normalizeContributionCalendar(
    {
      totalContributions: 25,
      weeks: [
        {
          days: [
            { date: "2026-01-04", contributionCount: 0, weekday: 0 },
            { date: "2026-01-05", contributionCount: 1, weekday: 1 },
            { date: "2026-01-06", contributionCount: 2, weekday: 2 },
            { date: "2026-01-07", contributionCount: 4, weekday: 3 },
            { date: "2026-01-08", contributionCount: 7, weekday: 4 },
            { date: "2026-01-09", contributionCount: 11, weekday: 5 },
            { date: "2026-01-10", contributionCount: 0, weekday: 6 },
          ],
        },
        {
          days: [
            { date: "2026-01-11", contributionCount: 0, weekday: 0 },
            { date: "2026-01-12", contributionCount: 3, weekday: 1 },
            { date: "2026-01-13", contributionCount: 0, weekday: 2 },
            { date: "2026-01-14", contributionCount: 1, weekday: 3 },
            { date: "2026-01-15", contributionCount: 0, weekday: 4 },
            { date: "2026-01-16", contributionCount: 2, weekday: 5 },
            { date: "2026-01-17", contributionCount: 0, weekday: 6 },
          ],
        },
      ],
    },
    { now, range },
  );
}

describe("generateCity", () => {
  it("maps every calendar day to exactly one tile", () => {
    const calendar = createCalendar();
    const city = generateCity(calendar, "PixelPioneer");

    expect(city.width).toBe(2);
    expect(city.height).toBe(7);
    expect(city.tiles).toHaveLength(14);
    expect(city.tiles.map((tile) => tile.date)).toEqual(
      calendar.weeks.flatMap((week) => week.days.map((day) => day.date)),
    );
    expect(city.tiles[0]?.date).toBe("2026-01-04");
    expect(city.tiles[7]?.date).toBe("2026-01-11");
    expect(city.tilesByKey["0,0"]?.date).toBe("2026-01-04");
    expect(city.tilesByKey["1,6"]?.date).toBe("2026-01-17");
  });

  it("is deterministic for the same calendar and player", () => {
    const first = generateCity(createCalendar(), "examplebuilder");
    const second = generateCity(createCalendar(), "examplebuilder");

    expect(JSON.stringify(first)).toBe(JSON.stringify(second));
  });

  it("applies contribution thresholds to building types", () => {
    const city = generateCity(createCalendar(), "examplebuilder");
    const byDate = new Map(city.tiles.map((tile) => [tile.date, tile]));

    expect(byDate.get("2026-01-04")?.buildingType).toBe("park");
    expect(byDate.get("2026-01-05")?.buildingType).toBe("house");
    expect(byDate.get("2026-01-06")?.buildingType).toBe("residential");
    expect(byDate.get("2026-01-07")?.buildingType).toBe("shop");
    expect(byDate.get("2026-01-08")?.buildingType).toBe("office");
    expect(byDate.get("2026-01-09")?.buildingType).toBe("skyscraper");
  });

  it("marks the busiest day as a landmark and awards tile XP", () => {
    const city = generateCity(createCalendar(), "examplebuilder");
    const landmark = city.tiles.find((tile) => tile.isLandmark);
    const house = city.tiles.find((tile) => tile.date === "2026-01-05");

    expect(city.landmarkDate).toBe("2026-01-09");
    expect(landmark?.buildingTexture).toBe("building_landmark");
    expect(house?.xp).toBe(15);
    expect(city.totalTileXp).toBeGreaterThan(0);
  });

  it("keeps rules contiguous with no gaps", () => {
    const counts = [0, 1, 2, 3, 4, 6, 7, 10, 11, 50];
    const kinds = counts.map((count) => ruleForCount(count).kind);
    expect(kinds).toEqual([
      "park",
      "house",
      "residential",
      "residential",
      "shop",
      "shop",
      "office",
      "office",
      "skyscraper",
      "skyscraper",
    ]);
  });
});
