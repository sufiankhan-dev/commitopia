import {
  Activity,
  CalendarCheck2,
  CalendarRange,
  Flame,
  Gem,
  TrendingUp,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import type { ProgressionSnapshot } from "@/types/city";
import { formatNumber } from "@/lib/utils";

export function StatsGrid({ stats }: { stats: ProgressionSnapshot }) {
  const items = [
    {
      icon: Gem,
      label: "Level",
      value: formatNumber(stats.level),
      accent: "text-gold",
    },
    {
      icon: TrendingUp,
      label: "Total XP",
      value: formatNumber(stats.totalXP),
      accent: "text-primary",
    },
    {
      icon: Activity,
      label: "Contributions",
      value: formatNumber(stats.totalContributions),
      accent: "text-secondary",
    },
    {
      icon: Flame,
      label: "Current streak",
      value: `${formatNumber(stats.currentStreak)}d`,
      accent: "text-gold",
    },
    {
      icon: CalendarRange,
      label: "Longest streak",
      value: `${formatNumber(stats.longestStreak)}d`,
      accent: "text-primary",
    },
    {
      icon: CalendarCheck2,
      label: "Active days",
      value: formatNumber(stats.activeDays),
      accent: "text-secondary",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-border/80 bg-surface/70 px-3 py-3"
        >
          <dt className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
            <item.icon className={`size-3.5 ${item.accent}`} aria-hidden />
            {item.label}
          </dt>
          <dd className="mt-1.5 font-pixel text-base text-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function LevelProgressCard({ stats }: { stats: ProgressionSnapshot }) {
  return (
    <div className="rounded-xl border border-border/80 bg-surface/70 p-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted">Level progress</p>
          <p className="mt-1 font-pixel text-xl text-foreground">
            {stats.level}{" "}
            <span className="font-sans text-xs font-medium text-muted">→ {stats.level + 1}</span>
          </p>
        </div>
        <p className="text-right text-xs text-muted">
          <span className="font-semibold text-primary">{formatNumber(stats.xpToNextLevel)} XP</span>
          <br />
          to next level
        </p>
      </div>
      <Progress
        className="mt-3"
        value={stats.xpIntoLevel}
        max={Math.max(1, stats.nextLevelXP - stats.levelStartXP)}
        label={`${formatNumber(stats.totalXP)} total XP`}
      />
    </div>
  );
}
