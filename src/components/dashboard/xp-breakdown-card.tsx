import { Flame, GitCommitHorizontal, Sparkles, Zap } from "lucide-react";
import { XP_RULES } from "@/game/data/buildingRules";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { xpBreakdown } from "@/lib/progression";
import type { ContributionCalendar } from "@/types/contributions";
import { formatNumber } from "@/lib/utils";

export function XpBreakdownCard({ calendar }: { calendar: ContributionCalendar }) {
  const breakdown = xpBreakdown(calendar);

  const rows = [
    {
      icon: GitCommitHorizontal,
      label: "Contributions",
      detail: `${formatNumber(breakdown.contributionXP / XP_RULES.perContribution)} × ${XP_RULES.perContribution} XP`,
      value: breakdown.contributionXP,
    },
    {
      icon: Sparkles,
      label: "Active days",
      detail: `${XP_RULES.perActiveDay} XP per active day`,
      value: breakdown.activeDayXP,
    },
    ...breakdown.streakBonuses.map((bonus) => ({
      icon: Flame,
      label: bonus.label,
      detail: "Streak milestone",
      value: bonus.xp,
    })),
  ];

  const max = Math.max(1, ...rows.map((row) => row.value));

  return (
    <Card className="bg-surface/60">
      <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle>XP breakdown</CardTitle>
          <CardDescription>How this year&apos;s work became XP.</CardDescription>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-gold/25 bg-gold/10 px-2.5 py-1.5 font-pixel text-[10px] text-gold">
          <Zap className="size-3" aria-hidden />
          {formatNumber(breakdown.totalXP)}
        </span>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border/80 bg-background/50 text-primary">
              <row.icon className="size-3.5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-medium text-foreground">{row.label}</p>
                <p className="shrink-0 font-pixel text-[10px] text-secondary">
                  +{formatNumber(row.value)}
                </p>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-background/80">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#5fbe76,#77d68b)]"
                    style={{ width: `${Math.max(4, (row.value / max) * 100)}%` }}
                  />
                </div>
                <p className="w-24 shrink-0 truncate text-right text-[9px] text-muted">
                  {row.detail}
                </p>
              </div>
            </div>
          </div>
        ))}

        <div className="flex items-center justify-between border-t border-border/70 pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Total</p>
          <p className="font-pixel text-sm text-gold">{formatNumber(breakdown.totalXP)} XP</p>
        </div>
      </CardContent>
    </Card>
  );
}
