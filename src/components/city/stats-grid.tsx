import {
  Activity,
  CalendarCheck2,
  CalendarRange,
  Flame,
  Gem,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { LEVEL_RULES } from "@/lib/progression/levels";
import type { ProgressionSnapshot } from "@/types/city";
import { cn, formatNumber } from "@/lib/utils";

export function StatsGrid({ stats }: { stats: ProgressionSnapshot }) {
  const items = [
    {
      icon: Gem,
      label: "Level",
      value: formatNumber(stats.level),
      hint: "Builder rank",
      accent: "text-gold",
      ring: "border-gold/25 bg-gold/10",
    },
    {
      icon: TrendingUp,
      label: "Total XP",
      value: formatNumber(stats.totalXP),
      hint: "Earned from contributions",
      accent: "text-primary",
      ring: "border-primary/25 bg-primary/10",
    },
    {
      icon: Activity,
      label: "Contributions",
      value: formatNumber(stats.totalContributions),
      hint: "Across the year",
      accent: "text-secondary",
      ring: "border-secondary/25 bg-secondary/10",
    },
    {
      icon: Flame,
      label: "Current streak",
      value: `${formatNumber(stats.currentStreak)}d`,
      hint: "Keep it alive",
      accent: "text-gold",
      ring: "border-gold/25 bg-gold/10",
    },
    {
      icon: CalendarRange,
      label: "Longest streak",
      value: `${formatNumber(stats.longestStreak)}d`,
      hint: "Personal best",
      accent: "text-primary",
      ring: "border-primary/25 bg-primary/10",
    },
    {
      icon: CalendarCheck2,
      label: "Active days",
      value: formatNumber(stats.activeDays),
      hint: "Days with contributions",
      accent: "text-secondary",
      ring: "border-secondary/25 bg-secondary/10",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
      {items.map((item) => (
        <div
          key={item.label}
          className="group relative overflow-hidden rounded-xl border border-border/75 bg-surface/60 px-3.5 py-3.5 shadow-[inset_0_1px_0_rgba(241,245,238,0.04)] transition-colors hover:border-primary/35 hover:bg-surface/80"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -right-6 -top-6 size-16 rounded-full bg-primary/[0.05] blur-xl transition-opacity group-hover:opacity-100"
          />
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
              {item.label}
            </dt>
            <span
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-md border",
                item.ring,
                item.accent,
              )}
            >
              <item.icon className="size-3" aria-hidden />
            </span>
          </div>
          <dd className="mt-2 font-pixel text-lg leading-none text-foreground">{item.value}</dd>
          <p className="mt-1.5 text-[10px] text-muted/70">{item.hint}</p>
        </div>
      ))}
    </dl>
  );
}

export function LevelProgressCard({ stats }: { stats: ProgressionSnapshot }) {
  const isMaxLevel = stats.level >= LEVEL_RULES.maxLevel;
  const levelSpan = Math.max(1, stats.nextLevelXP - stats.levelStartXP);
  const percent = Math.min(100, Math.max(0, Math.round(stats.levelProgress * 100)));

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-surface/65 p-5 shadow-[0_24px_60px_-45px_rgba(0,0,0,0.9)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 city-grid-bg opacity-20 [mask-image:radial-gradient(ellipse_at_100%_0%,black,transparent_70%)]"
      />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-muted">
            <Sparkles className="size-3 text-gold" aria-hidden />
            Level progress
          </p>
          <div className="mt-2 flex items-end gap-2">
            <p className="font-pixel text-3xl leading-none text-foreground">{stats.level}</p>
            {isMaxLevel ? (
              <span className="mb-0.5 rounded-md border border-gold/25 bg-gold/10 px-2 py-0.5 font-pixel text-[10px] uppercase tracking-[0.12em] text-gold">
                Max
              </span>
            ) : (
              <>
                <span className="mb-0.5 text-sm text-muted">→</span>
                <p className="mb-0.5 font-pixel text-lg text-primary">{stats.level + 1}</p>
              </>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-gold/25 bg-gold/10 px-3 py-2 text-right">
          <p className="font-pixel text-sm text-gold">{percent}%</p>
          <p className="mt-0.5 text-[9px] uppercase tracking-[0.12em] text-muted">
            {isMaxLevel ? "complete" : "to next"}
          </p>
        </div>
      </div>

      <Progress
        className="relative mt-4"
        value={isMaxLevel ? 1 : stats.xpIntoLevel}
        max={isMaxLevel ? 1 : levelSpan}
        label={`${formatNumber(stats.totalXP)} total XP`}
      />

      <div className="relative mt-3 flex items-center justify-between gap-3 text-[11px] text-muted">
        {isMaxLevel ? (
          <span className="font-semibold text-gold">Maximum builder rank reached</span>
        ) : (
          <span>
            <span className="font-semibold text-primary">
              {formatNumber(stats.xpToNextLevel)} XP
            </span>{" "}
            to level {stats.level + 1}
          </span>
        )}
        <span>{isMaxLevel ? "Top rank" : `${formatNumber(levelSpan)} XP per level`}</span>
      </div>
    </div>
  );
}
