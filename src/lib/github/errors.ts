export type GitHubErrorCode =
  | "UNAUTHORIZED"
  | "RATE_LIMITED"
  | "NETWORK"
  | "INVALID_RESPONSE"
  | "UNKNOWN";

export class GitHubIntegrationError extends Error {
  readonly code: GitHubErrorCode;
  readonly status: number | null;
  readonly resetAt: Date | null;

  constructor(
    code: GitHubErrorCode,
    message: string,
    options: { status?: number; resetAt?: Date } = {},
  ) {
    super(message);
    this.name = "GitHubIntegrationError";
    this.code = code;
    this.status = options.status ?? null;
    this.resetAt = options.resetAt ?? null;
  }

  /** Safe, user-facing copy. Never includes tokens or raw API payloads. */
  get userMessage(): string {
    switch (this.code) {
      case "UNAUTHORIZED":
        return "GitHub rejected our authorization. Reconnect your GitHub account to refresh your city.";
      case "RATE_LIMITED":
        return this.resetAt
          ? `GitHub's API rate limit was reached. Try again after ${this.resetAt.toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              timeZone: "UTC",
              timeZoneName: "short",
            })}.`
          : "GitHub's API rate limit was reached. Please try again in a little while.";
      case "NETWORK":
        return "We could not reach GitHub. Check your connection and try again.";
      case "INVALID_RESPONSE":
        return "GitHub returned an unexpected response. Please try again shortly.";
      default:
        return "Something went wrong while talking to GitHub. Please try again.";
    }
  }
}

export function asGitHubError(error: unknown): GitHubIntegrationError {
  if (error instanceof GitHubIntegrationError) return error;
  return new GitHubIntegrationError(
    "UNKNOWN",
    error instanceof Error ? error.message : "Unknown GitHub integration error",
  );
}
