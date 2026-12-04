import { z } from "zod";
import { errorResponse, jsonError, jsonOk, unauthorized } from "@/lib/api/responses";
import {
  CityNotFoundError,
  getOwnedCitySettings,
  updateOwnedCity,
} from "@/lib/city/service";
import { getCurrentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const cityUpdateSchema = z
  .object({
    name: z.string().trim().min(2, "City name must be at least 2 characters.").max(40).optional(),
    isPublic: z.boolean().optional(),
  })
  .strict()
  .refine((value) => value.name !== undefined || value.isPublic !== undefined, {
    message: "Provide a name or visibility setting.",
  });

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) return unauthorized();

    const city = await getOwnedCitySettings(session.user.id);
    if (!city) {
      return jsonError(
        "Your city has not been generated yet. Open the dashboard to sync GitHub.",
        404,
        "CITY_NOT_FOUND",
      );
    }
    return jsonOk({ city });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) return unauthorized();

    let payload: unknown;
    try {
      payload = await request.json();
    } catch {
      return jsonError("Request body must be valid JSON.", 400, "INVALID_JSON");
    }

    const parsed = cityUpdateSchema.safeParse(payload);
    if (!parsed.success) {
      return jsonError(
        parsed.error.issues[0]?.message ?? "Invalid city settings.",
        400,
        "INVALID_INPUT",
      );
    }

    try {
      const city = await updateOwnedCity(session.user.id, parsed.data);
      return jsonOk({ city });
    } catch (error) {
      if (error instanceof CityNotFoundError) {
        return jsonError(
          "Your city has not been generated yet. Open the dashboard to sync GitHub.",
          404,
          "CITY_NOT_FOUND",
        );
      }
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
