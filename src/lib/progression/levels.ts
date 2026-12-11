export const LEVEL_RULES = {
  /** XP required for level 2. */
  baseXP: 200,
  /** Threshold curve exponent: threshold(n) = baseXP * (n - 1) ^ exponent. */
  exponent: 2,
  maxLevel: 99,
} as const;

export interface LevelProgress {
  level: number;
  levelStartXP: number;
  nextLevelXP: number;
  xpIntoLevel: number;
  xpToNextLevel: number;
  progress: number;
}

export function xpForLevel(level: number): number {
  const normalized = Math.max(1, Math.floor(level));
  return Math.round(LEVEL_RULES.baseXP * Math.pow(normalized - 1, LEVEL_RULES.exponent));
}

export function levelForXp(totalXP: number): number {
  const xp = Math.max(0, Math.floor(totalXP));
  let level = 1;
  while (level < LEVEL_RULES.maxLevel && xp >= xpForLevel(level + 1)) {
    level += 1;
  }
  return level;
}

export function getLevelProgress(totalXP: number): LevelProgress {
  const xp = Math.max(0, Math.floor(totalXP));
  const level = levelForXp(xp);
  const levelStartXP = xpForLevel(level);
  const isMaxLevel = level >= LEVEL_RULES.maxLevel;

  // There is no level 100: pointing at its threshold would leave the bar
  // permanently short of 100% and advertise XP that can never be earned.
  const nextLevelXP = isMaxLevel ? xp : xpForLevel(level + 1);
  const span = Math.max(1, nextLevelXP - levelStartXP);
  const xpIntoLevel = Math.max(0, xp - levelStartXP);
  const progress = isMaxLevel ? 1 : Math.min(1, Math.max(0, xpIntoLevel / span));

  return {
    level,
    levelStartXP,
    nextLevelXP,
    xpIntoLevel,
    xpToNextLevel: isMaxLevel ? 0 : Math.max(0, nextLevelXP - xp),
    progress,
  };
}
