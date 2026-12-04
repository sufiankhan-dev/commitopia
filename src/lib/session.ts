import "server-only";

import { headers } from "next/headers";
import { cache } from "react";
import { getSessionFromHeaders } from "@/lib/auth";

/**
 * Reads the Better Auth session once per request. Layouts and pages can both
 * call this without repeating the database lookup.
 */
export const getCurrentSession = cache(async () => {
  const requestHeaders = await headers();
  return getSessionFromHeaders(requestHeaders);
});

export type CurrentSession = NonNullable<Awaited<ReturnType<typeof getCurrentSession>>>;
