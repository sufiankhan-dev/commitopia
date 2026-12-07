import "server-only";

import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { contributionCache } from "@/lib/db/schema";
import { reconcileFutureDays } from "@/lib/contributions/normalize";
import { GitHubIntegrationError, asGitHubError } from "@/lib/github/errors";
import { fetchGitHubContributions } from "@/lib/github/client";
import { GitHubTokenError, getGitHubAccessToken } from "@/lib/github/token";
import type { ContributionCalendar, GitHubViewer } from "@/types/contributions";

const CACHE_TTL_MS = 30 * 60 * 1000;

export interface ContributionData {
  calendar: ContributionCalendar;
  viewer: GitHubViewer;
  source: "github" | "cache";
  fetchedAt: string;
  warning: string | null;
  warningCode: "STALE_DATA" | null;
}

/**
 * Returns a fresh calendar from GitHub when the cache is older than 30 minutes,
 * otherwise reuses the cached calendar. If GitHub is temporarily unavailable we
 * fall back to cached data and surface an explicit warning — never fabricated
 * contributions.
 */
export async function getContributionData(
  userId: string,
  headers: Headers,
  now: Date = new Date(),
): Promise<ContributionData> {
  const db = getDb();
  const [cached] = await db
    .select()
    .from(contributionCache)
    .where(eq(contributionCache.userId, userId))
    .limit(1);

  if (cached && now.getTime() - new Date(cached.fetchedAt).getTime() < CACHE_TTL_MS) {
    return {
      calendar: reconcileFutureDays(cached.calendar, now),
      viewer: {
        login: cached.githubLogin,
        name: cached.githubName,
        avatarUrl: cached.githubAvatarUrl ?? "",
      },
      source: "cache",
      fetchedAt: new Date(cached.fetchedAt).toISOString(),
      warning: null,
      warningCode: null,
    };
  }

  try {
    const token = await getGitHubAccessToken(userId, headers);
    const fetched = await fetchGitHubContributions(token, { now });
    const fetchedAt = new Date();

    await db
      .insert(contributionCache)
      .values({
        userId,
        githubLogin: fetched.viewer.login,
        githubName: fetched.viewer.name,
        githubAvatarUrl: fetched.viewer.avatarUrl || null,
        totalContributions: fetched.calendar.totalContributions,
        calendar: fetched.calendar,
        fetchedAt,
      })
      .onConflictDoUpdate({
        target: contributionCache.userId,
        set: {
          githubLogin: fetched.viewer.login,
          githubName: fetched.viewer.name,
          githubAvatarUrl: fetched.viewer.avatarUrl || null,
          totalContributions: fetched.calendar.totalContributions,
          calendar: fetched.calendar,
          fetchedAt,
        },
      });

    return {
      calendar: fetched.calendar,
      viewer: fetched.viewer,
      source: "github",
      fetchedAt: fetchedAt.toISOString(),
      warning: null,
      warningCode: null,
    };
  } catch (error) {
    if (cached) {
      const message =
        error instanceof GitHubTokenError
          ? "Your GitHub authorization needs to be refreshed. Showing your last synced city."
          : `${asGitHubError(error).userMessage} Showing your last synced city.`;
      return {
        calendar: reconcileFutureDays(cached.calendar, now),
        viewer: {
          login: cached.githubLogin,
          name: cached.githubName,
          avatarUrl: cached.githubAvatarUrl ?? "",
        },
        source: "cache",
        fetchedAt: new Date(cached.fetchedAt).toISOString(),
        warning: message,
        warningCode: "STALE_DATA",
      };
    }

    if (error instanceof GitHubTokenError) {
      throw new GitHubIntegrationError("UNAUTHORIZED", error.message);
    }
    throw error;
  }
}

export async function getCachedContributionData(
  userId: string,
): Promise<ContributionData | null> {
  const db = getDb();
  const [cached] = await db
    .select()
    .from(contributionCache)
    .where(eq(contributionCache.userId, userId))
    .limit(1);
  if (!cached) return null;
  return {
    calendar: reconcileFutureDays(cached.calendar),
    viewer: {
      login: cached.githubLogin,
      name: cached.githubName,
      avatarUrl: cached.githubAvatarUrl ?? "",
    },
    source: "cache",
    fetchedAt: new Date(cached.fetchedAt).toISOString(),
    warning: null,
    warningCode: null,
  };
}
