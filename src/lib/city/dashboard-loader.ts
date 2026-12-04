import "server-only";

import { headers } from "next/headers";
import { AuthConfigurationError } from "@/lib/auth";
import { loadDashboardData } from "@/lib/city/service";
import { DatabaseNotConfiguredError } from "@/lib/db";
import { GitHubIntegrationError, asGitHubError } from "@/lib/github/errors";
import { GitHubTokenError } from "@/lib/github/token";
import { getCurrentSession } from "@/lib/session";
import type { CityExperienceData } from "@/types/city";

export type DashboardLoadResult =
  | { status: "ok"; data: CityExperienceData }
  | { status: "unauthenticated" }
  | {
      status: "error";
      title: string;
      message: string;
      code: "AUTH" | "DATABASE" | "GITHUB" | "UNKNOWN";
    };

/**
 * Shared server loader for the dashboard pages. It converts infrastructure
 * failures into safe, actionable messages instead of leaking internals.
 */
export async function loadDashboardExperience(): Promise<DashboardLoadResult> {
  const session = await getCurrentSession();
  if (!session) return { status: "unauthenticated" };

  const requestHeaders = await headers();

  try {
    const data = await loadDashboardData(
      {
        id: session.user.id,
        name: session.user.name ?? "Player",
        email: session.user.email,
        image: session.user.image ?? null,
      },
      requestHeaders,
    );
    return { status: "ok", data };
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return {
        status: "error",
        title: "Database not configured",
        message:
          "Commitopia needs a PostgreSQL database to store cities and progression. Add DATABASE_URL and run the migrations.",
        code: "DATABASE",
      };
    }
    if (error instanceof AuthConfigurationError) {
      return {
        status: "error",
        title: "Authentication not configured",
        message:
          "GitHub OAuth or Better Auth is missing configuration. Complete the setup before signing in.",
        code: "AUTH",
      };
    }
    if (error instanceof GitHubIntegrationError) {
      return {
        status: "error",
        title: error.code === "RATE_LIMITED" ? "GitHub rate limit reached" : "GitHub sync failed",
        message: error.userMessage,
        code: "GITHUB",
      };
    }
    if (error instanceof GitHubTokenError) {
      return {
        status: "error",
        title: "GitHub authorization expired",
        message: error.message,
        code: "GITHUB",
      };
    }

    const githubError = asGitHubError(error);
    console.error("Dashboard load failed", error instanceof Error ? error.message : error);
    return {
      status: "error",
      title: "Your city could not be loaded",
      message:
        githubError.code === "UNKNOWN"
          ? "An unexpected error occurred while building your city. Please try again shortly."
          : githubError.userMessage,
      code: githubError.code === "UNKNOWN" ? "UNKNOWN" : "GITHUB",
    };
  }
}
