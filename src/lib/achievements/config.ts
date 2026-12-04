export type AchievementMetric = "totalContributions" | "activeDays" | "longestStreak";

export type AchievementIconKey =
  | "brick"
  | "sprout"
  | "flame"
  | "map"
  | "building"
  | "landmark"
  | "crown";

export interface AchievementDefinition {
  key: string;
  name: string;
  description: string;
  metric: AchievementMetric;
  threshold: number;
  icon: AchievementIconKey;
}

/**
 * Achievements are configuration driven. Evaluation, database persistence and
 * the UI all read from this single list.
 */
export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    key: "first-brick",
    name: "First Brick",
    description: "Record your first contribution.",
    metric: "totalContributions",
    threshold: 1,
    icon: "brick",
  },
  {
    key: "getting-started",
    name: "Getting Started",
    description: "Be active on 3 different days.",
    metric: "activeDays",
    threshold: 3,
    icon: "sprout",
  },
  {
    key: "consistent-builder",
    name: "Consistent Builder",
    description: "Build a 7 day contribution streak.",
    metric: "longestStreak",
    threshold: 7,
    icon: "flame",
  },
  {
    key: "city-planner",
    name: "City Planner",
    description: "Be active on 30 different days.",
    metric: "activeDays",
    threshold: 30,
    icon: "map",
  },
  {
    key: "growing-city",
    name: "Growing City",
    description: "Reach 100 total contributions.",
    metric: "totalContributions",
    threshold: 100,
    icon: "building",
  },
  {
    key: "urban-legend",
    name: "Urban Legend",
    description: "Reach 500 total contributions.",
    metric: "totalContributions",
    threshold: 500,
    icon: "landmark",
  },
  {
    key: "master-builder",
    name: "Master Builder",
    description: "Reach 1,000 total contributions.",
    metric: "totalContributions",
    threshold: 1000,
    icon: "crown",
  },
] as const;

export function achievementRequirementLabel(definition: AchievementDefinition): string {
  switch (definition.metric) {
    case "totalContributions":
      return `${definition.threshold.toLocaleString("en-US")} total contributions`;
    case "activeDays":
      return `${definition.threshold} active days`;
    case "longestStreak":
      return `${definition.threshold} day streak`;
  }
}
