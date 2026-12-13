import { errorResponse, jsonError, jsonOk } from "@/lib/api/responses";
import { getPublicCityCached, normalizeUsername } from "@/lib/city/service";
import { isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> },
) {
  const { username } = await params;
  const normalized = normalizeUsername(username);
  if (!normalized) {
    return jsonError("That is not a valid GitHub username.", 400, "INVALID_USERNAME");
  }

  if (!isDatabaseConfigured()) {
    return jsonError(
      "Public city profiles require database configuration.",
      503,
      "DATABASE_NOT_CONFIGURED",
    );
  }

  try {
    const result = await getPublicCityCached(normalized);

    if (result.status === "not_found") {
      return jsonError("No public city exists for that username.", 404, "CITY_NOT_FOUND");
    }

    if (result.status === "pending") {
      return Response.json(
        {
          status: "pending",
          message: "This city exists but has not synced contribution data yet.",
        },
        { status: 202, headers: { "Cache-Control": "no-store" } },
      );
    }

    return jsonOk(
      { status: "ok", city: result.data },
      { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
