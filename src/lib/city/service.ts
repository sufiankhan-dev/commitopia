import "server-only";

import { desc, eq } from "drizzle-orm";
import { achievementViews, evaluateAchievements } from "@/lib/achievements/evaluate";
import { getContributionData, type ContributionData } from "@/lib/contributions/service";
import { getDb } from "@/lib/db";
import {
  achievement,
  city,
  contributionCache,
  playerStats,
  user,
} from "@/lib/db/schema";
import { calculateProgression } from "@/lib/progression";
import { readServerEnv } from "@/lib/server-env";
import type {
  CityExperienceData,
  CitySettings,
  PublicCityData,
} from "@/types/city";
import { DEMO_USERNAME, createDemoPublicCity } from "@/lib/demo";

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

export class CityNotFoundError extends Error {
  constructor() {
    super("City not found");
    this.name = "CityNotFoundError";
  }
}

export const GITHUB_USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i;

export function normalizeUsername(value: string): string | null {
  const trimmed = value.trim();
  if (!GITHUB_USERNAME_PATTERN.test(trimmed)) return null;
  return trimmed.toLowerCase();
}

export function cityPublicPath(username: string): string {
  return `/city/${encodeURIComponent(username.toLowerCase())}`;
}

function toCitySettings(
  row: typeof city.$inferSelect,
  appUrl: string,
): CitySettings {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    isPublic: row.isPublic,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    publicUrl: `${appUrl}${cityPublicPath(row.username)}`,
  };
}

/**
 * Fetches GitHub data (or the cache), derives progression, then persists the
 * city, stats and newly unlocked achievements. Persisted values are overwritten
 * with freshly derived values, which makes refreshes idempotent.
 */
export async function loadDashboardData(
  dashboardUser: DashboardUser,
  headers: Headers,
): Promise<CityExperienceData> {
  const { appUrl } = readServerEnv();
  const contributions = await getContributionData(dashboardUser.id, headers);

  return persistAndBuild(dashboardUser, contributions, appUrl);
}

async function persistAndBuild(
  dashboardUser: DashboardUser,
  contributions: ContributionData,
  appUrl: string,
): Promise<CityExperienceData> {
  const db = getDb();
  const stats = calculateProgression(contributions.calendar);
  const username = contributions.viewer.login.toLowerCase();
  const unlockedNow = evaluateAchievements(stats);

  let [cityRow] = await db
    .select()
    .from(city)
    .where(eq(city.userId, dashboardUser.id))
    .limit(1);

  if (!cityRow) {
    const inserted = await db
      .insert(city)
      .values({
        id: crypto.randomUUID(),
        userId: dashboardUser.id,
        username,
        name: `${contributions.viewer.login}'s City`,
        isPublic: false,
      })
      .returning();
    cityRow = inserted[0];
  } else if (cityRow.username !== username) {
    const updated = await db
      .update(city)
      .set({ username, updatedAt: new Date() })
      .where(eq(city.userId, dashboardUser.id))
      .returning();
    cityRow = updated[0];
  }

  if (!cityRow) {
    throw new CityNotFoundError();
  }

  await db
    .insert(playerStats)
    .values({
      id: crypto.randomUUID(),
      userId: dashboardUser.id,
      totalXP: stats.totalXP,
      level: stats.level,
      currentStreak: stats.currentStreak,
      longestStreak: stats.longestStreak,
      activeDays: stats.activeDays,
      totalContributions: stats.totalContributions,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: playerStats.userId,
      set: {
        totalXP: stats.totalXP,
        level: stats.level,
        currentStreak: stats.currentStreak,
        longestStreak: stats.longestStreak,
        activeDays: stats.activeDays,
        totalContributions: stats.totalContributions,
        updatedAt: new Date(),
      },
    });

  if (unlockedNow.length > 0) {
    await db
      .insert(achievement)
      .values(
        unlockedNow.map((definition) => ({
          id: crypto.randomUUID(),
          userId: dashboardUser.id,
          achievementKey: definition.key,
        })),
      )
      .onConflictDoNothing();
  }

  const unlockedRows = await db
    .select()
    .from(achievement)
    .where(eq(achievement.userId, dashboardUser.id))
    .orderBy(desc(achievement.unlockedAt));

  const unlockedAtByKey = new Map(
    unlockedRows.map((row) => [row.achievementKey, row.unlockedAt.toISOString()]),
  );

  return {
    source: contributions.source,
    isDemo: false,
    username: contributions.viewer.login,
    displayName: contributions.viewer.name ?? dashboardUser.name,
    avatarUrl: dashboardUser.image ?? contributions.viewer.avatarUrl ?? null,
    city: toCitySettings(cityRow, appUrl),
    calendar: contributions.calendar,
    stats,
    achievements: achievementViews(stats, unlockedAtByKey),
    warning: contributions.warning,
    warningCode: contributions.warningCode,
  };
}

export type PublicCityResult =
  | { status: "ok"; data: PublicCityData }
  | { status: "not_found" }
  | { status: "pending" };

export async function getPublicCity(usernameInput: string): Promise<PublicCityResult> {
  const username = normalizeUsername(usernameInput);
  if (!username) return { status: "not_found" };

  if (username === DEMO_USERNAME) {
    return { status: "ok", data: createDemoPublicCity() };
  }

  const db = getDb();
  const [row] = await db
    .select({
      userId: city.userId,
      username: city.username,
      cityName: city.name,
      isPublic: city.isPublic,
      displayName: user.name,
      avatarUrl: user.image,
    })
    .from(city)
    .innerJoin(user, eq(city.userId, user.id))
    .where(eq(city.username, username))
    .limit(1);

  if (!row || !row.isPublic) {
    return { status: "not_found" };
  }

  const [cacheRow] = await db
    .select()
    .from(contributionCache)
    .where(eq(contributionCache.userId, row.userId))
    .limit(1);

  if (!cacheRow) {
    return { status: "pending" };
  }

  const achievementRows = await db
    .select()
    .from(achievement)
    .where(eq(achievement.userId, row.userId))
    .orderBy(desc(achievement.unlockedAt));

  // Prefer live derivation from the cached calendar so public stats can never
  // drift from the city that is rendered.
  const stats = calculateProgression(cacheRow.calendar);

  const unlockedAtByKey = new Map(
    achievementRows.map((entry) => [entry.achievementKey, entry.unlockedAt.toISOString()]),
  );

  return {
    status: "ok",
    data: {
      username: row.username,
      displayName: row.displayName,
      avatarUrl: row.avatarUrl,
      level: stats.level,
      totalXP: stats.totalXP,
      totalContributions: stats.totalContributions,
      currentStreak: stats.currentStreak,
      longestStreak: stats.longestStreak,
      activeDays: stats.activeDays,
      cityName: row.cityName,
      calendar: cacheRow.calendar,
      achievements: achievementViews(stats, unlockedAtByKey),
      stats,
      isDemo: false,
    },
  };
}

export async function getOwnedCity(userId: string) {
  const db = getDb();
  const [row] = await db.select().from(city).where(eq(city.userId, userId)).limit(1);
  return row ?? null;
}

export async function getOwnedCitySettings(userId: string): Promise<CitySettings | null> {
  const row = await getOwnedCity(userId);
  if (!row) return null;
  return toCitySettings(row, readServerEnv().appUrl);
}

export interface CityUpdateInput {
  name?: string;
  isPublic?: boolean;
}

export async function updateOwnedCity(
  userId: string,
  input: CityUpdateInput,
): Promise<CitySettings> {
  const db = getDb();
  const { appUrl } = readServerEnv();
  const updates: Partial<typeof city.$inferInsert> = { updatedAt: new Date() };
  if (input.name !== undefined) updates.name = input.name.trim();
  if (input.isPublic !== undefined) updates.isPublic = input.isPublic;

  const [row] = await db
    .update(city)
    .set(updates)
    .where(eq(city.userId, userId))
    .returning();

  if (!row) {
    throw new CityNotFoundError();
  }
  return toCitySettings(row, appUrl);
}
