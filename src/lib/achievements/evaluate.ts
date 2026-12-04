import {
  ACHIEVEMENTS,
  achievementRequirementLabel,
  type AchievementDefinition,
} from "@/lib/achievements/config";
import type { AchievementView, ProgressionSnapshot } from "@/types/city";

export type AchievementMetrics = Pick<
  ProgressionSnapshot,
  "totalContributions" | "activeDays" | "longestStreak"
>;

export function meetsRequirement(
  definition: AchievementDefinition,
  metrics: AchievementMetrics,
): boolean {
  return metrics[definition.metric] >= definition.threshold;
}

export function evaluateAchievements(metrics: AchievementMetrics): AchievementDefinition[] {
  return ACHIEVEMENTS.filter((definition) => meetsRequirement(definition, metrics));
}

export function achievementViews(
  metrics: AchievementMetrics,
  unlockedAtByKey: ReadonlyMap<string, string>,
): AchievementView[] {
  return ACHIEVEMENTS.map((definition) => {
    const unlockedAt = unlockedAtByKey.get(definition.key) ?? null;
    return {
      definition,
      unlockedAt,
      unlocked: unlockedAt !== null || meetsRequirement(definition, metrics),
      requirementLabel: achievementRequirementLabel(definition),
    };
  });
}
