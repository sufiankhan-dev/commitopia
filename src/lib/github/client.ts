import "server-only";

import {
  addDays,
  startOfUTCDay,
  startOfUTCWeek,
  toDateKey,
} from "@/lib/dates";
import {
  normalizeContributionCalendar,
  type ContributionRange,
} from "@/lib/contributions/normalize";
import type { ContributionCalendar, GitHubViewer } from "@/types/contributions";
import { GitHubIntegrationError } from "./errors";
import { githubGraphQlResponseSchema } from "./schema";

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";
const HISTORY_DAYS = 365;

const CONTRIBUTION_QUERY = /* GraphQL */ `
  query CommitopiaContributions($from: DateTime!, $to: DateTime!) {
    viewer {
      login
      name
      avatarUrl
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              weekday
            }
          }
        }
      }
    }
  }
`;

export interface ContributionQueryRange extends ContributionRange {
  queryFrom: string;
  queryTo: string;
}

/**
 * The calendar is a 53-column grid, but GitHub rejects contribution queries
 * that span more than one year. The query window is therefore exactly 365 days
 * ending today. The grid is widened to whole Sunday-Saturday weeks for
 * rendering, so days in the leading partial week are zero-filled.
 */
export function buildContributionRange(now: Date = new Date()): ContributionQueryRange {
  const today = startOfUTCDay(now);
  const from = addDays(today, -HISTORY_DAYS);
  const start = startOfUTCWeek(from);
  const end = addDays(startOfUTCWeek(today), 6);

  return {
    startDate: toDateKey(start),
    endDate: toDateKey(end),
    queryFrom: `${toDateKey(from)}T00:00:00.000Z`,
    queryTo: now.toISOString(),
  };
}

export interface FetchedContributions {
  calendar: ContributionCalendar;
  viewer: GitHubViewer;
}

export async function fetchGitHubContributions(
  accessToken: string,
  options: { now?: Date; signal?: AbortSignal } = {},
): Promise<FetchedContributions> {
  const now = options.now ?? new Date();
  const range = buildContributionRange(now);

  let response: Response;
  try {
    response = await fetch(GITHUB_GRAPHQL_URL, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "User-Agent": "Commitopia/0.1",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({
        query: CONTRIBUTION_QUERY,
        variables: { from: range.queryFrom, to: range.queryTo },
      }),
      cache: "no-store",
      signal: options.signal ?? AbortSignal.timeout(12_000),
    });
  } catch {
    throw new GitHubIntegrationError("NETWORK", "Network request to GitHub failed");
  }

  if (!response.ok) {
    throw errorForResponse(response);
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    throw new GitHubIntegrationError("INVALID_RESPONSE", "GitHub returned invalid JSON", {
      status: response.status,
    });
  }

  const parsed = githubGraphQlResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new GitHubIntegrationError("INVALID_RESPONSE", "GitHub response failed validation", {
      status: response.status,
    });
  }

  const apiErrors = parsed.data.errors ?? [];
  if (apiErrors.length > 0) {
    const rateLimited = apiErrors.some(
      (entry) => entry.type === "RATE_LIMITED" || /rate limit/i.test(entry.message),
    );
    if (rateLimited) {
      throw new GitHubIntegrationError("RATE_LIMITED", "GitHub API rate limit exceeded", {
        resetAt: parseRateLimitReset(response.headers),
      });
    }
    if (apiErrors.some((entry) => /bad credentials|not authorized/i.test(entry.message))) {
      throw new GitHubIntegrationError("UNAUTHORIZED", "GitHub rejected the access token");
    }
    throw new GitHubIntegrationError(
      "INVALID_RESPONSE",
      `GitHub GraphQL error: ${apiErrors[0]?.message ?? "unknown error"}`,
    );
  }

  const viewer = parsed.data.data?.viewer;
  if (!viewer) {
    throw new GitHubIntegrationError("UNAUTHORIZED", "GitHub viewer could not be resolved");
  }

  const rawCalendar = viewer.contributionsCollection.contributionCalendar;
  const calendar = normalizeContributionCalendar(
    {
      totalContributions: rawCalendar.totalContributions,
      weeks: rawCalendar.weeks.map((week) => ({
        days: week.contributionDays.map((day) => ({
          date: day.date,
          contributionCount: day.contributionCount,
          weekday: day.weekday,
        })),
      })),
    },
    { now, range: { startDate: range.startDate, endDate: range.endDate } },
  );

  return {
    calendar,
    viewer: {
      login: viewer.login,
      name: viewer.name?.trim() || null,
      avatarUrl: viewer.avatarUrl ?? "",
    },
  };
}

function errorForResponse(response: Response): GitHubIntegrationError {
  const resetAt = parseRateLimitReset(response.headers);
  if (response.status === 401) {
    return new GitHubIntegrationError("UNAUTHORIZED", "GitHub access token is invalid", {
      status: 401,
    });
  }
  if (
    response.status === 429 ||
    response.headers.get("x-ratelimit-remaining") === "0"
  ) {
    return new GitHubIntegrationError("RATE_LIMITED", "GitHub API rate limit exceeded", {
      status: response.status,
      resetAt,
    });
  }
  if (response.status === 403) {
    return new GitHubIntegrationError("UNAUTHORIZED", "GitHub denied access", {
      status: 403,
    });
  }
  return new GitHubIntegrationError(
    "INVALID_RESPONSE",
    `GitHub responded with status ${response.status}`,
    { status: response.status },
  );
}

function parseRateLimitReset(headers: Headers): Date | undefined {
  const raw = headers.get("x-ratelimit-reset");
  if (!raw) return undefined;
  const seconds = Number(raw);
  if (!Number.isFinite(seconds)) return undefined;
  return new Date(seconds * 1000);
}
