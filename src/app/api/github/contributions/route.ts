import { headers } from "next/headers";
import { errorResponse, jsonOk, unauthorized } from "@/lib/api/responses";
import { getContributionData } from "@/lib/contributions/service";
import { getCurrentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * Returns the signed-in player's normalized contribution calendar. Access
 * tokens stay on the server and are never part of this payload.
 */
export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) return unauthorized();

    const requestHeaders = await headers();
    const contributions = await getContributionData(session.user.id, requestHeaders);

    return jsonOk({
      calendar: contributions.calendar,
      viewer: contributions.viewer,
      source: contributions.source,
      fetchedAt: contributions.fetchedAt,
      warning: contributions.warning,
      warningCode: contributions.warningCode,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
