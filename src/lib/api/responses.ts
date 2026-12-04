import { DatabaseNotConfiguredError } from "@/lib/db";
import { GitHubIntegrationError, asGitHubError } from "@/lib/github/errors";
import { GitHubTokenError } from "@/lib/github/token";

export class UnauthorizedError extends Error {
  constructor() {
    super("Authentication required.");
    this.name = "UnauthorizedError";
  }
}

export function jsonError(message: string, status: number, code?: string): Response {
  return Response.json({ error: message, ...(code ? { code } : {}) }, { status });
}

export function jsonOk(data: unknown, init?: ResponseInit): Response {
  return Response.json(data, {
    ...init,
    headers: { "Cache-Control": "no-store", ...init?.headers },
  });
}

export function unauthorized(): Response {
  return jsonError("Sign in with GitHub to continue.", 401, "UNAUTHORIZED");
}

/** Maps known integration failures to safe HTTP responses. */
export function errorResponse(error: unknown): Response {
  if (error instanceof UnauthorizedError) return unauthorized();

  if (error instanceof DatabaseNotConfiguredError) {
    return jsonError(
      "The database is not configured on this deployment.",
      503,
      "DATABASE_NOT_CONFIGURED",
    );
  }

  if (error instanceof GitHubTokenError) {
    return jsonError(error.message, 401, error.code);
  }

  if (error instanceof GitHubIntegrationError) {
    const status =
      error.code === "UNAUTHORIZED"
        ? 401
        : error.code === "RATE_LIMITED"
          ? 429
          : 502;
    return jsonError(error.userMessage, status, error.code);
  }

  const githubError = asGitHubError(error);
  if (githubError.code !== "UNKNOWN") {
    return jsonError(githubError.userMessage, 502, githubError.code);
  }

  console.error("Unhandled API error", error instanceof Error ? error.message : error);
  return jsonError("Something went wrong. Please try again.", 500, "INTERNAL");
}
