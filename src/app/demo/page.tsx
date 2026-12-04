import { ArrowRight, FlaskConical, Info } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import type { Metadata } from "next";
import Link from "next/link";
import { AchievementCount, AchievementGrid } from "@/components/city/achievement-grid";
import { CityGame } from "@/components/city/CityGame";
import { ContributionSummary } from "@/components/city/contribution-summary";
import { LevelProgressCard, StatsGrid } from "@/components/city/stats-grid";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createDemoExperience } from "@/lib/demo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Demo city",
  description:
    "Explore a sample Commitopia city built from deterministic demo contribution data.",
};

export default function DemoPage() {
  const experience = createDemoExperience();

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-gold/30 bg-gold/8 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <FlaskConical className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
            <div>
              <p className="text-sm font-semibold text-gold">You are exploring demo mode</p>
              <p className="text-xs leading-relaxed text-gold/80">
                This city uses deterministic sample data for {"@"}
                {experience.username}. It is not connected to a real GitHub account.
              </p>
            </div>
          </div>
          <Button asChild size="sm" className="shrink-0">
            <Link href="/login">
              <GithubIcon aria-hidden />
              Build my real city
            </Link>
          </Button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-pixel text-2xl leading-tight sm:text-3xl">
                {experience.city.name}
              </h1>
              <Badge variant="gold">Demo</Badge>
            </div>
            <p className="mt-2 text-sm text-muted">
              A sample year from {"@"}
              {experience.username} · {experience.displayName}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">Level {experience.stats.level}</Badge>
            <Badge variant="default">{experience.stats.totalContributions} contributions</Badge>
          </div>
        </div>

        <section className="mt-5" aria-label="Demo city game">
          <CityGame
            calendar={experience.calendar}
            username={experience.username}
            cityName={experience.city.name}
            stats={experience.stats}
          />
        </section>

        <section className="mt-5" aria-label="Demo statistics">
          <StatsGrid stats={experience.stats} />
        </section>

        <div className="mt-6 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            <LevelProgressCard stats={experience.stats} />
            <ContributionSummary calendar={experience.calendar} />
            <Card className="bg-surface/70">
              <CardContent className="flex gap-3 p-4">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-sm font-semibold text-foreground">How demo mode works</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    A seeded generator produces a realistic year with weekend dips, a
                    vacation gap and a 32 day streak. The game, XP and achievement logic
                    are the same as a real connected account.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-surface/60">
            <CardContent className="p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-foreground">Achievements</h2>
                <AchievementCount achievements={experience.achievements} />
              </div>
              <AchievementGrid achievements={experience.achievements} />
            </CardContent>
          </Card>
        </div>

        <section className="mt-8 overflow-hidden rounded-2xl border border-primary/25 bg-elevated/60 p-6 text-center sm:p-8">
          <h2 className="font-pixel text-lg leading-tight sm:text-xl">
            This is what your year could look like
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
            Connect GitHub and Commitopia will build the real thing from your contribution
            calendar — no repository access needed.
          </p>
          <Button asChild className="mt-5">
            <Link href="/login">
              <GithubIcon aria-hidden />
              Connect GitHub
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
