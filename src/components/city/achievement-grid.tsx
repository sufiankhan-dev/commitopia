import {
  Building2,
  Crown,
  Flame,
  Hammer,
  Landmark,
  Lock,
  Map,
  Sprout,
  Trophy,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { AchievementIconKey } from "@/lib/achievements/config";
import type { AchievementView } from "@/types/city";
import { cn, formatNumber } from "@/lib/utils";

const icons: Record<AchievementIconKey, typeof Trophy> = {
  brick: Hammer,
  sprout: Sprout,
  flame: Flame,
  map: Map,
  building: Building2,
  landmark: Landmark,
  crown: Crown,
};

export function AchievementGrid({
  achievements,
  showLocked = true,
  columns = "three",
}: {
  achievements: AchievementView[];
  showLocked?: boolean;
  columns?: "two" | "three";
}) {
  const visible = showLocked ? achievements : achievements.filter((entry) => entry.unlocked);

  if (visible.length === 0) {
    return (
      <Card className="bg-background/45">
        <CardContent className="p-6 text-center">
          <Trophy className="mx-auto size-7 text-border" aria-hidden />
          <p className="mt-3 text-sm font-medium text-foreground">No achievements yet</p>
          <p className="mt-1 text-xs text-muted">
            Land your first contribution to unlock First Brick.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div
      className={cn(
        "grid gap-3",
        columns === "three" ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2",
      )}
    >
      {visible.map((entry) => {
        const Icon = icons[entry.definition.icon];
        return (
          <div
            key={entry.definition.key}
            className={cn(
              "relative flex gap-3 rounded-xl border p-3.5",
              entry.unlocked
                ? "border-primary/25 bg-primary/6"
                : "border-border/80 bg-background/35",
            )}
          >
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-lg border",
                entry.unlocked
                  ? "border-gold/30 bg-gold/10 text-gold"
                  : "border-border bg-elevated text-muted/60",
              )}
            >
              {entry.unlocked ? (
                <Icon className="size-4.5" aria-hidden />
              ) : (
                <Lock className="size-3.5" aria-hidden />
              )}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p
                  className={cn(
                    "truncate text-sm font-semibold",
                    entry.unlocked ? "text-foreground" : "text-muted",
                  )}
                >
                  {entry.definition.name}
                </p>
                {entry.unlocked ? (
                  <Badge variant="gold" className="px-1.5 py-0 text-[9px]">
                    Unlocked
                  </Badge>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                {entry.definition.description}
              </p>
              {entry.unlocked && entry.unlockedAt ? (
                <p className="mt-1 text-[10px] uppercase tracking-wider text-muted/70">
                  {formatDate(entry.unlockedAt)}
                </p>
              ) : (
                <p className="mt-1 text-[10px] uppercase tracking-wider text-muted/60">
                  {entry.requirementLabel}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function AchievementCount({ achievements }: { achievements: AchievementView[] }) {
  const unlocked = achievements.filter((entry) => entry.unlocked).length;
  return (
    <Badge variant={unlocked > 0 ? "gold" : "muted"}>
      {formatNumber(unlocked)} / {formatNumber(achievements.length)} unlocked
    </Badge>
  );
}
