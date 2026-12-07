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
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
            <Link href="/dashboard">
              <ArrowLeft aria-hidden />
              Back to dashboard
            </Link>
          </Button>
          <h1 className="text-3xl font-medium leading-[1.05] tracking-[-0.03em] sm:text-4xl">
            {data.city.name}
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
            <span>@{data.username}</span>
            <Badge variant="primary">Level {data.stats.level}</Badge>
            <Badge variant="default">{data.stats.totalXP.toLocaleString("en-US")} XP</Badge>
            <Badge variant={data.city.isPublic ? "gold" : "muted"}>
              {data.city.isPublic ? "Public" : "Private"}
            </Badge>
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
          <DataWarning
            message={data.warning}
            reconnectHref="/login?reauth=1&next=/dashboard/city"
          />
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

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <LevelProgressCard stats={data.stats} />
          <XpBreakdownCard calendar={data.calendar} />
        </div>
        <div className="space-y-4">
          <ContributionSummary calendar={data.calendar} weeks={52} />
          <Card className="bg-surface/60">
            <CardContent className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
                    Achievements
                  </h2>
                  <p className="mt-0.5 text-xs text-muted">Milestones from your city&apos;s history.</p>
                </div>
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
