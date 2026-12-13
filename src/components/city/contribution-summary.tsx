import { CalendarDays, Flame, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ContributionCalendar } from "@/types/contributions";
import { formatNumber } from "@/lib/utils";

const LEVELS = [
  "bg-border/35",
  "bg-primary/20",
  "bg-primary/38",
  "bg-primary/58",
  "bg-primary/78",
  "bg-primary",
] as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

function monthLabel(date: string): string {
  const [year, month] = date.split("-");
  const name = MONTHS[Number(month) - 1];
  return name && year ? `${name} ${year}` : date;
}

function levelForCount(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count <= 4) return 3;
  if (count <= 6) return 4;
  return 5;
}

export function ContributionSummary({
  calendar,
  weeks = 26,
}: {
  calendar: ContributionCalendar;
  weeks?: number;
}) {
  const visibleWeeks = calendar.weeks.slice(-weeks);
  const visibleDays = visibleWeeks.flatMap((week) => week.days).filter((day) => !day.isFuture);
  const total = visibleDays.reduce((sum, day) => sum + day.contributionCount, 0);
  const activeDays = visibleDays.filter((day) => day.contributionCount > 0).length;
  const bestDay = visibleDays.reduce(
    (best, day) => (day.contributionCount > best.count ? { count: day.contributionCount, date: day.date } : best),
    { count: 0, date: "" },
  );
  const firstVisibleDay = visibleWeeks[0]?.days.find((day) => !day.isFuture);
  const lastVisibleDay = visibleDays[visibleDays.length - 1];
  const rangeLabel =
    firstVisibleDay && lastVisibleDay
      ? `${monthLabel(firstVisibleDay.date)} – ${monthLabel(lastVisibleDay.date)}`
      : `${calendar.startDate.slice(0, 4)}–${calendar.endDate.slice(0, 4)}`;

  return (
    <Card className="overflow-hidden bg-surface/60">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>Contribution summary</CardTitle>
            <CardDescription>
              {formatNumber(total)} contributions across the recent {visibleWeeks.length} weeks
            </CardDescription>
          </div>
          <span className="rounded-md border border-border/70 bg-background/50 px-2 py-1 font-pixel text-[9px] uppercase tracking-[0.12em] text-muted">
            {rangeLabel}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto pb-1">
          <div
            className="grid w-max grid-flow-col grid-rows-7 gap-[3px]"
            role="img"
            aria-label="Contribution activity heatmap for recent weeks"
          >
            {visibleWeeks.flatMap((week, weekIndex) =>
              Array.from({ length: 7 }, (_, dayIndex) => {
                const day = week.days[dayIndex];
                if (!day) {
                  return (
                    <span
                      key={`${weekIndex}-${dayIndex}`}
                      className="size-3 rounded-[2px] bg-transparent"
                    />
                  );
                }
                return (
                  <span
                    key={day.date}
                    title={`${day.date}: ${day.contributionCount} contribution${
                      day.contributionCount === 1 ? "" : "s"
                    }`}
                    className={`size-3 rounded-[2px] transition-transform hover:scale-125 ${
                      day.isFuture ? "bg-border/20" : LEVELS[levelForCount(day.contributionCount)]
                    }`}
                  />
                );
              }),
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted">
            Less
            {LEVELS.map((level) => (
              <span key={level} className={`size-2.5 rounded-[2px] ${level}`} />
            ))}
            More
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[10px] text-muted">
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3 text-primary" aria-hidden />
              {formatNumber(activeDays)} active days
            </span>
            <span className="inline-flex items-center gap-1">
              <Flame className="size-3 text-gold" aria-hidden />
              best {formatNumber(bestDay.count)}/day
            </span>
            <span className="inline-flex items-center gap-1">
              <Sparkles className="size-3 text-secondary" aria-hidden />
              {formatNumber(calendar.totalContributions)} total
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
