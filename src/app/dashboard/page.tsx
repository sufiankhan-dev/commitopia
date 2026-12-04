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

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-pixel text-[10px] uppercase tracking-[0.2em] text-primary">
            Player dashboard
          </p>
          <h1 className="mt-2 font-pixel text-2xl leading-tight sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
            <span>
              {data.city.name} · built from {data.stats.totalContributions.toLocaleString("en-US")}{" "}
              contributions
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
            <Badge variant="muted">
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

      {data.warning ? (
        <div className="mt-4">
          <DataWarning message={data.warning} />
        </div>
      ) : null}

      <section className="mt-5" aria-label="Your city">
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
        <div className="space-y-4">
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

        <div className="space-y-4">
          <LevelProgressCard stats={data.stats} />
          <XpBreakdownCard calendar={data.calendar} />

          <Card id="city-settings" className="bg-surface/70">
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
