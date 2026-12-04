import { desc, eq } from "drizzle-orm";
import { errorResponse, jsonError, jsonOk, unauthorized } from "@/lib/api/responses";
import { achievementViews } from "@/lib/achievements/evaluate";
import { getDb } from "@/lib/db";
import { achievement, playerStats } from "@/lib/db/schema";
import { getLevelProgress } from "@/lib/progression/levels";
import { getCurrentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session) return unauthorized();

    const db = getDb();
    const [row] = await db
      .select()
      .from(playerStats)
      .where(eq(playerStats.userId, session.user.id))
      .limit(1);

    if (!row) {
      return jsonError(
        "No progression has been recorded yet. Open the dashboard to sync GitHub.",
        404,
        "PROGRESSION_NOT_FOUND",
      );
    }

    const progress = getLevelProgress(row.totalXP);
    const achievementRows = await db
      .select()
      .from(achievement)
      .where(eq(achievement.userId, session.user.id))
      .orderBy(desc(achievement.unlockedAt));

    const unlockedAtByKey = new Map(
      achievementRows.map((entry) => [entry.achievementKey, entry.unlockedAt.toISOString()]),
    );

    const metrics = {
      totalContributions: row.totalContributions,
      activeDays: row.activeDays,
      longestStreak: row.longestStreak,
    };

    return jsonOk({
      stats: {
        totalXP: row.totalXP,
        level: progress.level,
        currentStreak: row.currentStreak,
        longestStreak: row.longestStreak,
        activeDays: row.activeDays,
        totalContributions: row.totalContributions,
        levelStartXP: progress.levelStartXP,
        nextLevelXP: progress.nextLevelXP,
        xpIntoLevel: progress.xpIntoLevel,
        xpToNextLevel: progress.xpToNextLevel,
        levelProgress: progress.progress,
        updatedAt: row.updatedAt.toISOString(),
      },
      achievements: achievementViews(metrics, unlockedAtByKey),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
