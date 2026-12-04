import { Flame, GitCommitHorizontal, Sparkles } from "lucide-react";
import { XP_RULES } from "@/game/data/buildingRules";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

  return (
    <Card className="bg-surface/70">
      <CardHeader>
        <CardTitle>XP breakdown</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-background/60 text-primary">
              <row.icon className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-foreground">{row.label}</p>
              <p className="text-[10px] text-muted">{row.detail}</p>
            </div>
            <p className="font-pixel text-xs text-secondary">+{formatNumber(row.value)}</p>
          </div>
        ))}

        <div className="flex items-center justify-between border-t border-border/70 pt-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Total</p>
          <p className="font-pixel text-sm text-gold">{formatNumber(breakdown.totalXP)} XP</p>
        </div>
      </CardContent>
    </Card>
  );
}
