import { getAuthOrNull } from "@/lib/auth";

async function handleAuthRequest(request: Request): Promise<Response> {
  const auth = getAuthOrNull();
  if (!auth) {
    return Response.json(
      {
        error: "Authentication is not configured.",
        missing: ["DATABASE_URL", "BETTER_AUTH_SECRET", "GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET"],
      },
      { status: 503 },
    );
  }
  return auth.handler(request);
}

export const GET = handleAuthRequest;
export const POST = handleAuthRequest;
export const PATCH = handleAuthRequest;
export const PUT = handleAuthRequest;
export const DELETE = handleAuthRequest;
