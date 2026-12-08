import { ruleForCount, XP_RULES } from "@/game/data/buildingRules";
import type {
  CityTile,
  GeneratedCity,
  TileDecoration,
} from "@/game/types/game.types";
import { createDeterministicRandom } from "@/game/utils/deterministicRandom";
import type { ContributionCalendar, ContributionDay } from "@/types/contributions";

const GRASS_TEXTURES = ["ground_grass_0", "ground_grass_1", "ground_grass_2"] as const;
const GRASS_BUSY_TEXTURES = [
  "ground_grass_busy_0",
  "ground_grass_busy_1",
  "ground_grass_busy_2",
] as const;
const PARK_TEXTURES = ["ground_park_0", "ground_park_1", "ground_park_2"] as const;

/** Busiest blocks get the warmer, sun-bleached lawn variant. */
const BUSY_DAY_THRESHOLD = 7;

/**
 * Deterministically converts a contribution calendar into a city. The only
 * inputs are the calendar and a stable player identifier, so refreshing the
 * page can never reshuffle buildings.
 */
export function generateCity(
  calendar: ContributionCalendar,
  username: string,
): GeneratedCity {
  const seed = `${username.toLowerCase()}:${calendar.startDate}:${calendar.endDate}`;
  const days = flattenDays(calendar);
  const tiles: CityTile[] = [];
  const tilesByKey: Record<string, CityTile> = {};

  const candidates = days.filter((day) => !day.isFuture && day.contributionCount > 0);
  const maxContributionCount = candidates.reduce(
    (max, day) => Math.max(max, day.contributionCount),
    0,
  );
  const landmarkDay =
    maxContributionCount >= 7
      ? candidates.find((day) => day.contributionCount === maxContributionCount)
      : undefined;

  let totalTileXp = 0;

  for (let column = 0; column < calendar.weeks.length; column += 1) {
    const week = calendar.weeks[column];
    if (!week) continue;
    for (const day of week.days) {
      const row = day.weekday;
      if (row < 0 || row > 6) continue;
      const tile = buildTile({
        day,
        column,
        row,
        username,
        isLandmark: landmarkDay?.date === day.date,
      });
      tiles.push(tile);
      tilesByKey[`${tile.column},${tile.row}`] = tile;
      totalTileXp += tile.xp;
    }
  }

  return {
    seed,
    username: username.toLowerCase(),
    width: Math.max(1, calendar.weeks.length),
    height: 7,
    tiles,
    tilesByKey,
    landmarkDate: landmarkDay?.date ?? null,
    totalTileXp,
    maxContributionCount,
  };
}

interface BuildTileArgs {
  day: ContributionDay;
  column: number;
  row: number;
  username: string;
  isLandmark: boolean;
}

function buildTile({ day, column, row, username, isLandmark }: BuildTileArgs): CityTile {
  const tileSeed = `${username.toLowerCase()}:${day.date}`;
  const random = createDeterministicRandom(tileSeed);
  const count = Math.max(0, day.contributionCount);
  const isFuture = Boolean(day.isFuture);
  const rule = ruleForCount(count);

  const buildingVariant = Math.floor(random() * rule.variantCount);
  const buildingTexture = isFuture || rule.kind === "park"
    ? ""
    : isLandmark
      ? "building_landmark"
      : `${rule.texturePrefix}_${buildingVariant}`;

  const groundTexture = pickGroundTexture({
    isFuture,
    isLandmark,
    count,
    random,
  });

  const decorations = isFuture
    ? []
    : buildDecorations({
        kind: rule.kind,
        isLandmark,
        random,
        tileSeed,
      });

  const xp = isFuture ? 0 : count * XP_RULES.perContribution + (count > 0 ? XP_RULES.perActiveDay : 0);

  return {
    date: day.date,
    contributionCount: count,
    weekday: day.weekday,
    column,
    row,
    buildingType: rule.kind,
    buildingVariant,
    buildingTexture,
    groundTexture,
    xp,
    isFuture,
    isLandmark,
    decorations,
  };
}

function pickGroundTexture(args: {
  isFuture: boolean;
  isLandmark: boolean;
  count: number;
  random: () => number;
}): string {
  if (args.isFuture) return "ground_future";
  if (args.isLandmark) return "ground_plaza";
  if (args.count === 0) {
    return PARK_TEXTURES[Math.floor(args.random() * PARK_TEXTURES.length)] ?? "ground_park_0";
  }
  if (args.count >= BUSY_DAY_THRESHOLD) {
    const index = Math.floor(args.random() * GRASS_BUSY_TEXTURES.length);
    return GRASS_BUSY_TEXTURES[index] ?? "ground_grass_busy_0";
  }
  return GRASS_TEXTURES[Math.floor(args.random() * GRASS_TEXTURES.length)] ?? "ground_grass_0";
}

function buildDecorations(args: {
  kind: string;
  isLandmark: boolean;
  random: () => number;
  tileSeed: string;
}): TileDecoration[] {
  const { kind, isLandmark, random } = args;
  const decorations: TileDecoration[] = [];

  if (isLandmark) {
    decorations.push({ texture: "deco_flag", offsetX: -18, offsetY: 2, scale: 1 });
    return decorations;
  }

  if (kind === "park") {
    const roll = random();
    if (roll < 0.12) {
      decorations.push({ texture: "deco_fountain", offsetX: 0, offsetY: 0, scale: 1 });
      return decorations;
    }
    const first = pickParkDecoration(random);
    decorations.push(first);
    if (random() < 0.35) {
      const second = pickParkDecoration(random);
      decorations.push({
        ...second,
        offsetX: second.offsetX === 0 ? 14 : -14,
        offsetY: second.offsetY === 0 ? 2 : second.offsetY,
        scale: 0.85,
      });
    }
    return decorations;
  }

  if (random() < 0.22) {
    const textures = ["deco_lamp", "deco_planter", "deco_bush_0", "deco_flowers_0"];
    const texture = textures[Math.floor(random() * textures.length)] ?? "deco_bush_0";
    const leftSide = random() < 0.5;
    decorations.push({
      texture,
      offsetX: leftSide ? -20 : 20,
      offsetY: 4,
      scale: 0.9,
    });
  }

  return decorations;
}

function pickParkDecoration(random: () => number): TileDecoration {
  const options: TileDecoration[] = [
    { texture: "deco_tree_0", offsetX: -12, offsetY: 0, scale: 1 },
    { texture: "deco_tree_1", offsetX: 10, offsetY: 3, scale: 0.9 },
    { texture: "deco_tree_2", offsetX: 8, offsetY: -2, scale: 0.8 },
    { texture: "deco_pine_0", offsetX: -10, offsetY: 1, scale: 1 },
    { texture: "deco_pine_1", offsetX: 12, offsetY: 0, scale: 0.9 },
    { texture: "deco_bush_0", offsetX: 10, offsetY: 4, scale: 0.9 },
    { texture: "deco_bush_1", offsetX: -11, offsetY: 4, scale: 0.8 },
    { texture: "deco_flowers_0", offsetX: 12, offsetY: 5, scale: 0.9 },
    { texture: "deco_flowers_1", offsetX: -12, offsetY: 4, scale: 0.9 },
    { texture: "deco_bench", offsetX: 0, offsetY: 4, scale: 0.9 },
    { texture: "deco_tree_0", offsetX: 0, offsetY: -1, scale: 1.05 },
  ];
  return options[Math.floor(random() * options.length)] ?? options[0]!;
}

function flattenDays(calendar: ContributionCalendar): ContributionDay[] {
  return calendar.weeks
    .flatMap((week) => week.days)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function findLandmarkTile(city: GeneratedCity): CityTile | undefined {
  return city.tiles.find((tile) => tile.isLandmark);
}
