import "server-only";

import { desc, eq } from "drizzle-orm";
import { revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";
import { achievementViews, evaluateAchievements } from "@/lib/achievements/evaluate";
import { reconcileFutureDays } from "@/lib/contributions/normalize";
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

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23505"
  );
}

/**
 * A GitHub login can be released and reclaimed by another account while the
 * previous owner has not synced yet. In that case the handle is already taken,
 * so derive a stable, URL-safe fallback instead of failing the dashboard.
 */
function fallbackHandle(username: string, userId: string): string {
  const suffix = userId.replace(/[^a-z0-9]/gi, "").slice(-8).toLowerCase() || "city";
  const maxBase = Math.max(1, 38 - suffix.length);
  const base = username.slice(0, maxBase).replace(/-+$/, "") || "player";
  return `${base}-${suffix}`;
}

/**
 * Request-scoped so the dashboard layout and page share a single city lookup.
 */
async function readOwnedCity(userId: string) {
  const db = getDb();
  const [row] = await db.select().from(city).where(eq(city.userId, userId)).limit(1);
  return row ?? null;
}

const selectOwnedCity = cache(readOwnedCity);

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

  let cityRow = await selectOwnedCity(dashboardUser.id);

  if (!cityRow) {
    const baseValues = {
      userId: dashboardUser.id,
      username,
      name: `${contributions.viewer.login}'s City`,
      isPublic: false,
    };

    // Two tabs opening the dashboard at once must not race on the unique
    // userId; the loser simply reads the row the winner inserted.
    await db
      .insert(city)
      .values({ id: crypto.randomUUID(), ...baseValues })
      .onConflictDoNothing();

    cityRow = await readOwnedCity(dashboardUser.id);

    if (!cityRow) {
      const [inserted] = await db
        .insert(city)
        .values({
          id: crypto.randomUUID(),
          ...baseValues,
          username: fallbackHandle(username, dashboardUser.id),
        })
        .onConflictDoNothing()
        .returning();
      cityRow = inserted ?? (await readOwnedCity(dashboardUser.id));
    }
  } else if (cityRow.username !== username) {
    try {
      const [updated] = await db
        .update(city)
        .set({ username, updatedAt: new Date() })
        .where(eq(city.userId, dashboardUser.id))
        .returning();
      if (updated) cityRow = updated;
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
      // Another account currently holds this login. Keep the existing public
      // handle; it becomes correct again once GitHub releases the old name.
      console.warn(
        "City username is owned by another account; keeping the previous handle.",
      );
    }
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
  // drift from the city that is rendered. Future-day flags are rebuilt for the
  // current date because the cache may have been written days ago.
  const calendar = reconcileFutureDays(cacheRow.calendar);
  const stats = calculateProgression(calendar);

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
      calendar,
      achievements: achievementViews(stats, unlockedAtByKey),
      stats,
    },
  };
}

/**
 * Public profiles are the shareable, high-traffic surface. The underlying
 * loader performs three queries per view, so cache the composed result briefly
 * and invalidate it explicitly whenever an owner changes their settings.
 */
const cachedPublicCity = unstable_cache(getPublicCity, ["public-city"], {
  revalidate: 60,
  tags: ["public-city"],
});

export function getPublicCityCached(usernameInput: string): Promise<PublicCityResult> {
  return cachedPublicCity(usernameInput);
}

/**
 * Public handles for the sitemap. Cached with the same tag as the profiles so
 * privacy and rename changes propagate together.
 */
export const getPublicCityUsernames = unstable_cache(
  async (): Promise<{ username: string; updatedAt: string }[]> => {
    const db = getDb();
    const rows = await db
      .select({ username: city.username, updatedAt: city.updatedAt })
      .from(city)
      .where(eq(city.isPublic, true))
      .orderBy(desc(city.updatedAt))
      .limit(5000);

    return rows.map((row) => ({
      username: row.username,
      updatedAt: row.updatedAt.toISOString(),
    }));
  },
  ["public-city-usernames"],
  { revalidate: 300, tags: ["public-city"] },
);

export async function getOwnedCity(userId: string) {
  return selectOwnedCity(userId);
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

  // Privacy and name changes must show up immediately on the public profile.
  revalidateTag("public-city");

  return toCitySettings(row, appUrl);
}
