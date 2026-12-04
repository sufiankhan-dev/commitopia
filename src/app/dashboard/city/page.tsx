import { ArrowLeft, Share2 } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AchievementCount, AchievementGrid } from "@/components/city/achievement-grid";
import { CityGame } from "@/components/city/CityGame";
import { ContributionSummary } from "@/components/city/contribution-summary";
import { LevelProgressCard, StatsGrid } from "@/components/city/stats-grid";
import { DashboardError, DataWarning } from "@/components/dashboard/dashboard-error";
import { XpBreakdownCard } from "@/components/dashboard/xp-breakdown-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { loadDashboardExperience } from "@/lib/city/dashboard-loader";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My city",
  description: "Explore your generated Commitopia city.",
};

export default async function DashboardCityPage() {
  const result = await loadDashboardExperience();
  if (result.status === "unauthenticated") redirect("/login?next=/dashboard/city");
  if (result.status === "error") {
    return <DashboardError title={result.title} message={result.message} code={result.code} />;
  }

  const data = result.data;

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2">
            <Link href="/dashboard">
              <ArrowLeft aria-hidden />
              Back to dashboard
            </Link>
          </Button>
          <h1 className="font-pixel text-2xl leading-tight sm:text-3xl">{data.city.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
            <span>@{data.username}</span>
            <Badge variant="primary">Level {data.stats.level}</Badge>
            <Badge variant="default">{data.stats.totalXP.toLocaleString("en-US")} XP</Badge>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {data.city.isPublic ? (
            <Button asChild variant="secondary" size="sm">
              <Link href={`/city/${encodeURIComponent(data.username)}`}>
                <Share2 aria-hidden />
                Public profile
              </Link>
            </Button>
          ) : (
            <Button asChild variant="secondary" size="sm">
              <Link href="/dashboard#city-settings">Make city public</Link>
            </Button>
          )}
          <Button asChild variant="outline" size="sm">
            <a
              href={`https://github.com/${encodeURIComponent(data.username)}`}
              target="_blank"
              rel="noreferrer noopener"
            >
              <GithubIcon aria-hidden />
              GitHub
            </a>
          </Button>
        </div>
      </div>

      {data.warning ? (
        <div className="mb-4">
          <DataWarning message={data.warning} />
        </div>
      ) : null}

      <CityGame
        calendar={data.calendar}
        username={data.username}
        cityName={data.city.name}
        stats={data.stats}
        heightClassName="h-[min(72vh,52rem)]"
      />

      <div className="mt-4">
        <StatsGrid stats={data.stats} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-4">
          <LevelProgressCard stats={data.stats} />
          <XpBreakdownCard calendar={data.calendar} />
        </div>
        <div className="space-y-4">
          <ContributionSummary calendar={data.calendar} weeks={52} />
          <Card className="bg-surface/60">
            <CardContent className="p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-foreground">Achievements</h2>
                <AchievementCount achievements={data.achievements} />
              </div>
              <AchievementGrid achievements={data.achievements} columns="two" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
