import {
  Building2,
  Check,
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
      <div className="rounded-xl border border-dashed border-border/80 bg-background/30 p-8 text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-xl border border-border/80 bg-elevated/70 text-muted">
          <Trophy className="size-5" aria-hidden />
        </span>
        <p className="mt-3 text-sm font-medium text-foreground">No achievements yet</p>
        <p className="mt-1 text-xs text-muted">
          Land your first contribution to unlock First Brick.
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid gap-2.5",
        columns === "three" ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2",
      )}
    >
      {visible.map((entry) => {
        const Icon = icons[entry.definition.icon];
        return (
          <div
            key={entry.definition.key}
            className={cn(
              "group relative flex gap-3 overflow-hidden rounded-xl border p-3.5 transition-colors",
              entry.unlocked
                ? "border-primary/25 bg-[linear-gradient(135deg,rgba(119,214,139,0.09),rgba(25,35,29,0.5))] hover:border-primary/45"
                : "border-border/70 bg-background/30 hover:border-border",
            )}
          >
            {entry.unlocked ? (
              <span
                aria-hidden
                className="pointer-events-none absolute -right-8 -top-8 size-20 rounded-full bg-primary/10 blur-2xl"
              />
            ) : null}
            <span
              className={cn(
                "relative grid size-9 shrink-0 place-items-center rounded-lg border",
                entry.unlocked
                  ? "border-gold/30 bg-gold/10 text-gold shadow-[0_0_18px_-6px_rgba(242,198,109,0.45)]"
                  : "border-border/80 bg-elevated/70 text-muted/50",
              )}
            >
              {entry.unlocked ? (
                <Icon className="size-4" aria-hidden />
              ) : (
                <Lock className="size-3.5" aria-hidden />
              )}
            </span>
            <div className="relative min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <p
                  className={cn(
                    "truncate text-[13px] font-semibold",
                    entry.unlocked ? "text-foreground" : "text-muted",
                  )}
                >
                  {entry.definition.name}
                </p>
                {entry.unlocked ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-gold/30 bg-gold/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-gold">
                    <Check className="size-2.5" aria-hidden />
                    Unlocked
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                {entry.definition.description}
              </p>
              <p className="mt-1.5 text-[9px] uppercase tracking-[0.12em] text-muted/60">
                {entry.unlocked && entry.unlockedAt
                  ? formatDate(entry.unlockedAt)
                  : entry.requirementLabel}
              </p>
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
