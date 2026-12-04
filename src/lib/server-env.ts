import "server-only";

export interface ServerEnv {
  databaseUrl: string | null;
  betterAuthSecret: string | null;
  betterAuthUrl: string | null;
  githubClientId: string | null;
  githubClientSecret: string | null;
  appUrl: string;
}

export interface ConfigStatus {
  databaseReady: boolean;
  githubReady: boolean;
  authReady: boolean;
  missing: string[];
  recommended: string[];
  appUrl: string;
}

function nonEmpty(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function readServerEnv(): ServerEnv {
  const betterAuthUrl = nonEmpty(process.env.BETTER_AUTH_URL);
  const publicAppUrl = nonEmpty(process.env.NEXT_PUBLIC_APP_URL);
  const vercelUrl = nonEmpty(process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL);
  const fallback = vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000";

  return {
    databaseUrl: nonEmpty(process.env.DATABASE_URL),
    betterAuthSecret: nonEmpty(process.env.BETTER_AUTH_SECRET),
    betterAuthUrl,
    githubClientId: nonEmpty(process.env.GITHUB_CLIENT_ID),
    githubClientSecret: nonEmpty(process.env.GITHUB_CLIENT_SECRET),
    appUrl: (betterAuthUrl ?? publicAppUrl ?? fallback).replace(/\/+$/, ""),
  };
}

export function getConfigStatus(): ConfigStatus {
  const env = readServerEnv();
  const missing: string[] = [];
  const recommended: string[] = [];

  if (!env.databaseUrl) missing.push("DATABASE_URL");
  if (!env.betterAuthSecret) missing.push("BETTER_AUTH_SECRET");
  if (!env.githubClientId) missing.push("GITHUB_CLIENT_ID");
  if (!env.githubClientSecret) missing.push("GITHUB_CLIENT_SECRET");

  if (!env.betterAuthUrl) recommended.push("BETTER_AUTH_URL");
  if (!process.env.NEXT_PUBLIC_APP_URL) recommended.push("NEXT_PUBLIC_APP_URL");

  const databaseReady = Boolean(env.databaseUrl);
  const githubReady = Boolean(env.githubClientId && env.githubClientSecret);
  const authReady =
    databaseReady && githubReady && Boolean(env.betterAuthSecret) && env.appUrl.length > 0;

  return {
    databaseReady,
    githubReady,
    authReady,
    missing,
    recommended,
    appUrl: env.appUrl,
  };
}

export function isAuthConfigured(): boolean {
  return getConfigStatus().authReady;
}
