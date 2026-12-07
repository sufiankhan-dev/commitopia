import { ArrowUpRight, Map, ShieldCheck, Sparkles } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AchievementCount, AchievementGrid } from "@/components/city/achievement-grid";
import { CityGame } from "@/components/city/CityGame";
import { ContributionSummary } from "@/components/city/contribution-summary";
import { LevelProgressCard, StatsGrid } from "@/components/city/stats-grid";
import { CitySettingsForm } from "@/components/dashboard/city-settings-form";
import { DashboardError, DataWarning } from "@/components/dashboard/dashboard-error";
import { XpBreakdownCard } from "@/components/dashboard/xp-breakdown-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { loadDashboardExperience } from "@/lib/city/dashboard-loader";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Commitopia city, progression and achievements.",
};

export default async function DashboardPage() {
  const result = await loadDashboardExperience();
  if (result.status === "unauthenticated") redirect("/login?next=/dashboard");
  if (result.status === "error") {
    return <DashboardError title={result.title} message={result.message} code={result.code} />;
  }

  const data = result.data;
  const firstName = data.displayName.split(" ")[0] ?? data.displayName;
  const plotCount = data.calendar.weeks.reduce((total, week) => total + week.days.length, 0);

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-surface/45 px-5 py-6 shadow-[0_30px_80px_-60px_rgba(0,0,0,0.95)] sm:px-7 sm:py-7">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 city-grid-bg opacity-25 [mask-image:radial-gradient(ellipse_at_0%_0%,black,transparent_72%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-16 -top-20 size-56 rounded-full bg-primary/[0.08] blur-3xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 font-pixel text-[10px] uppercase tracking-[0.2em] text-primary">
              <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(119,214,139,0.8)]" aria-hidden />
              Player dashboard
            </p>
            <h1 className="mt-3 text-3xl font-medium leading-[1.05] tracking-[-0.03em] sm:text-4xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
              <span>
                {data.city.name} · built from{" "}
                {data.stats.totalContributions.toLocaleString("en-US")} contributions
              </span>
              <Badge variant={data.source === "github" ? "primary" : "muted"}>
                <GithubIcon className="size-3" aria-hidden />
                {data.source === "github" ? "Synced from GitHub" : "Cached snapshot"}
              </Badge>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {data.city.isPublic ? (
              <Button asChild variant="secondary" size="sm">
                <Link href={`/city/${encodeURIComponent(data.username)}`}>
                  <ArrowUpRight aria-hidden />
                  View public profile
                </Link>
              </Button>
            ) : (
              <Badge variant="muted" className="h-9 px-3">
                <ShieldCheck className="size-3" aria-hidden />
                Private city
              </Badge>
            )}
            <Button asChild size="sm">
              <Link href="/dashboard/city">
                <Map aria-hidden />
                Open city view
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {data.warning ? (
        <div className="mt-4">
          <DataWarning
            message={data.warning}
            reconnectHref="/login?reauth=1&next=/dashboard"
          />
        </div>
      ) : null}

      <section className="mt-5" aria-label="Your city">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">Your world</h2>
            <p className="mt-0.5 text-xs text-muted">
              Drag to pan, scroll to zoom, select a plot to inspect it.
            </p>
          </div>
          <span className="font-pixel text-[9px] uppercase tracking-[0.16em] text-muted">
            {data.calendar.weeks.length} weeks · {plotCount} plots
          </span>
        </div>
        <CityGame
          calendar={data.calendar}
          username={data.username}
          cityName={data.city.name}
          stats={data.stats}
        />
      </section>

      <section className="mt-4" aria-label="Player statistics">
        <StatsGrid stats={data.stats} />
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="min-w-0 space-y-4">
          <Card className="bg-surface/60">
            <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
              <div>
                <CardTitle>Achievements</CardTitle>
                <CardDescription>Milestones unlocked by your contribution history.</CardDescription>
              </div>
              <AchievementCount achievements={data.achievements} />
            </CardHeader>
            <CardContent>
              <AchievementGrid
                achievements={data.achievements}
                showLocked={false}
                columns="two"
              />
            </CardContent>
          </Card>

          <ContributionSummary calendar={data.calendar} weeks={26} />
        </div>

        <div className="min-w-0 space-y-4">
          <LevelProgressCard stats={data.stats} />
          <XpBreakdownCard calendar={data.calendar} />

          <Card id="city-settings" className="bg-surface/60">
            <CardHeader>
              <CardTitle>City settings</CardTitle>
              <CardDescription>Rename your city or control who can visit it.</CardDescription>
            </CardHeader>
            <CardContent>
              <CitySettingsForm
                initialName={data.city.name}
                initialPublic={data.city.isPublic}
                username={data.city.username}
                publicUrl={data.city.publicUrl}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <p className="mt-6 flex items-center gap-2 text-[11px] text-muted">
        <Sparkles className="size-3.5 text-gold" aria-hidden />
        Your city is regenerated from the contribution calendar each sync. Completed days never
        lose their buildings.
      </p>
    </div>
  );
}
