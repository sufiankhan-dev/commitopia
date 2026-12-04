import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "@/lib/db";
import * as schema from "@/lib/db/schema";
import { getConfigStatus, readServerEnv } from "@/lib/server-env";

export class AuthConfigurationError extends Error {
  readonly missing: string[];

  constructor(missing: string[]) {
    super(
      missing.length > 0
        ? `Authentication is not configured. Missing: ${missing.join(", ")}`
        : "Authentication is not configured.",
    );
    this.name = "AuthConfigurationError";
    this.missing = missing;
  }
}

function createAuth() {
  const env = readServerEnv();
  const status = getConfigStatus();
  if (!status.authReady) {
    throw new AuthConfigurationError(status.missing);
  }

  return betterAuth({
    appName: "Commitopia",
    baseURL: env.appUrl,
    secret: env.betterAuthSecret ?? undefined,
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema,
    }),
    socialProviders: {
      github: {
        clientId: env.githubClientId!,
        clientSecret: env.githubClientSecret!,
        // Read-only profile access. No repository scope is requested.
        scope: ["read:user", "user:email"],
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    trustedOrigins: [
      env.appUrl,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ],
    plugins: [nextCookies()],
  });
}

export type AuthInstance = ReturnType<typeof createAuth>;

let cachedAuth: AuthInstance | null = null;

export function getAuth(): AuthInstance {
  if (cachedAuth) return cachedAuth;
  cachedAuth = createAuth();
  return cachedAuth;
}

export function getAuthOrNull(): AuthInstance | null {
  try {
    return getAuth();
  } catch (error) {
    if (error instanceof AuthConfigurationError) return null;
    throw error;
  }
}

export async function getSessionFromHeaders(headers: Headers) {
  if (!getConfigStatus().authReady) return null;
  try {
    return await getAuth().api.getSession({ headers });
  } catch (error) {
    console.error("Failed to read session", error instanceof Error ? error.message : error);
    return null;
  }
}
