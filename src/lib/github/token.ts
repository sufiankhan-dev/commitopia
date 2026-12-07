import "server-only";
import { and, eq } from "drizzle-orm";
import { getAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { account } from "@/lib/db/schema";
import { readServerEnv } from "@/lib/server-env";

export class GitHubTokenError extends Error {
  readonly code: "NO_ACCOUNT" | "TOKEN_REFRESH_FAILED" | "SESSION_INVALID";

  constructor(code: GitHubTokenError["code"], message: string) {
    super(message);
    this.name = "GitHubTokenError";
    this.code = code;
  }
}

/**
 * Resolves a valid GitHub access token server-side. Better Auth transparently
 * refreshes expiring tokens and decrypts stored values; the token is never
 * returned to the browser.
 */
export async function getGitHubAccessToken(userId: string, headers: Headers): Promise<string> {
  const db = getDb();
  const [record] = await db
    .select({ id: account.id, providerId: account.providerId })
    .from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, "github")))
    .limit(1);

  if (!record) {
    throw new GitHubTokenError(
      "NO_ACCOUNT",
      "No GitHub account is linked to this session. Sign in with GitHub again.",
    );
  }

  try {
    // Better Auth treats token endpoints as state-changing requests and applies
    // its CSRF origin check. Page navigations do not send an Origin header, so
    // derive one from the configured app URL before calling the endpoint. The
    // call is entirely server-side; no cookie or token reaches the browser.
    const tokenHeaders = new Headers(headers);
    tokenHeaders.set("origin", readServerEnv().appUrl);

    const token = await getAuth().api.getAccessToken({
      body: { accountId: record.id },
      headers: tokenHeaders,
    });
    if (!token.accessToken) {
      throw new GitHubTokenError(
        "TOKEN_REFRESH_FAILED",
        "GitHub did not return an access token. Reconnect your GitHub account.",
      );
    }
    return token.accessToken;
  } catch (error) {
    if (error instanceof GitHubTokenError) throw error;
    throw new GitHubTokenError(
      "TOKEN_REFRESH_FAILED",
      "Your GitHub authorization could not be refreshed. Please sign in again.",
    );
  }
}
