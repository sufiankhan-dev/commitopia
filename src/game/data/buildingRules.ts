import type { BuildingKind } from "@/game/types/game.types";

export interface BuildingRule {
  kind: BuildingKind;
  label: string;
  /** Minimum contributions (inclusive) for this building. */
  min: number;
  /** Maximum contributions (inclusive); null means unbounded. */
  max: number | null;
  variantCount: number;
  texturePrefix: string;
  /** Tailwind-friendly accent used by UI badges. */
  accent: "muted" | "green" | "gold" | "blue" | "violet";
}

/**
 * Contribution thresholds live here and nowhere else. Phaser scenes and UI
 * components read these rules rather than hardcoding numbers.
 */
export const BUILDING_RULES: readonly BuildingRule[] = [
  {
    kind: "park",
    label: "Park",
    min: 0,
    max: 0,
    variantCount: 3,
    texturePrefix: "ground_park",
    accent: "muted",
  },
  {
    kind: "house",
    label: "Small House",
    min: 1,
    max: 1,
    variantCount: 3,
    texturePrefix: "building_house",
    accent: "green",
  },
  {
    kind: "residential",
    label: "Residential",
    min: 2,
    max: 3,
    variantCount: 3,
    texturePrefix: "building_residential",
    accent: "green",
  },
  {
    kind: "shop",
    label: "Workshop / Shop",
    min: 4,
    max: 6,
    variantCount: 3,
    texturePrefix: "building_shop",
    accent: "gold",
  },
  {
    kind: "office",
    label: "Office Building",
    min: 7,
    max: 10,
    variantCount: 3,
    texturePrefix: "building_office",
    accent: "blue",
  },
  {
    kind: "skyscraper",
    label: "Skyscraper",
    min: 11,
    max: null,
    variantCount: 3,
    texturePrefix: "building_skyscraper",
    accent: "violet",
  },
] as const;

export function ruleForCount(count: number): BuildingRule {
  const safeCount = Math.max(0, Math.floor(count));
  const rule = BUILDING_RULES.find(
    (candidate) =>
      safeCount >= candidate.min && (candidate.max === null || safeCount <= candidate.max),
  );
  return rule ?? (BUILDING_RULES[BUILDING_RULES.length - 1] as BuildingRule);
}

export function ruleForKind(kind: BuildingKind): BuildingRule {
  const rule = BUILDING_RULES.find((candidate) => candidate.kind === kind);
  if (!rule) {
    throw new Error(`Unknown building kind: ${kind}`);
  }
  return rule;
}

export function buildingLabel(
  kind: BuildingKind,
  options: { isLandmark?: boolean; isFuture?: boolean } = {},
): string {
  if (options.isFuture) return "Future Plot";
  if (options.isLandmark) return "City Landmark";
  return ruleForKind(kind).label;
}

export const XP_RULES = {
  perContribution: 10,
  perActiveDay: 5,
  streakBonuses: [
    { minStreak: 7, xp: 50, label: "7-day streak" },
    { minStreak: 30, xp: 250, label: "30-day streak" },
  ],
} as const;
