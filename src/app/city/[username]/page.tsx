import { ArrowLeft, Sparkles } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Metadata } from "next";
import { AchievementCount, AchievementGrid } from "@/components/city/achievement-grid";
import { CityGame } from "@/components/city/CityGame";
import { ContributionSummary } from "@/components/city/contribution-summary";
import { ShareProfileButton } from "@/components/city/share-profile-button";
import { LevelProgressCard, StatsGrid } from "@/components/city/stats-grid";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getPublicCity } from "@/lib/city/service";
import { isDatabaseConfigured } from "@/lib/db";
import { DEMO_USERNAME } from "@/lib/demo";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

const loadPublicCity = cache(getPublicCity);

type PageProps = { params: Promise<{ username: string }> };

function isDemoUsername(username: string): boolean {
  return username.toLowerCase() === DEMO_USERNAME;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  if (!isDatabaseConfigured() && !isDemoUsername(username)) {
    return { title: "City unavailable" };
  }

  try {
    const result = await loadPublicCity(username);
    if (result.status !== "ok") return { title: "City not found" };
    return {
      title: `${result.data.username}'s city`,
      description: `Explore ${result.data.username}'s pixel art Commitopia city — level ${result.data.level}, ${formatNumber(result.data.totalContributions)} contributions.`,
      openGraph: {
        title: `${result.data.username}'s Commitopia city`,
        description: `Level ${result.data.level} · ${formatNumber(result.data.totalXP)} XP · ${formatNumber(result.data.totalContributions)} contributions`,
        images: ["/assets/previews/hero-city.png"],
      },
    };
  } catch {
    return { title: "City unavailable" };
  }
}

export default async function PublicCityPage({ params }: PageProps) {
  const { username } = await params;

  if (!isDatabaseConfigured() && !isDemoUsername(username)) {
    return <Unavailable username={username} />;
  }

  let result;
  try {
    result = await loadPublicCity(username);
  } catch (error) {
    console.error("Could not load public city", error instanceof Error ? error.message : error);
    return <Unavailable username={username} />;
  }

  if (result.status === "not_found") notFound();

  if (result.status === "pending") {
    return (
      <>
        <SiteHeader />
        <main id="main-content" className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
          <Badge variant="gold" className="mb-4">
            Syncing
          </Badge>
          <h1 className="font-pixel text-2xl">This city is still being built</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            The public profile exists, but no contribution data has been synced yet. Ask
            the owner to open their dashboard once, then check back.
          </p>
          <Button asChild className="mt-6" variant="secondary">
            <Link href="/demo">Explore the demo city</Link>
          </Button>
        </main>
        <SiteFooter />
      </>
    );
  }

  const data = result.data;

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-5 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <Avatar avatarUrl={data.avatarUrl} username={data.username} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-pixel text-2xl leading-tight sm:text-3xl">{data.cityName}</h1>
                {data.isDemo ? <Badge variant="gold">Demo</Badge> : null}
                <Badge variant="primary">Level {data.level}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted">
                Built by{" "}
                <span className="font-semibold text-foreground">{data.displayName}</span> ·{" "}
                <span className="font-mono text-xs">@{data.username}</span>
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                <Sparkles className="size-3 text-gold" aria-hidden />
                {formatNumber(data.totalContributions)} contributions · {formatNumber(data.totalXP)} XP
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <a
                href={`https://github.com/${encodeURIComponent(data.username)}`}
                target="_blank"
                rel="noreferrer noopener"
              >
                <GithubIcon aria-hidden />
                GitHub profile
              </a>
            </Button>
            <ShareProfileButton username={data.username} />
          </div>
        </div>

        <section className="mt-5" aria-label={`${data.username}'s city`}>
          <CityGame
            calendar={data.calendar}
            username={data.username}
            cityName={data.cityName}
            readOnly
            stats={data.stats}
          />
        </section>

        <section className="mt-5" aria-label="Player statistics">
          <StatsGrid stats={data.stats} />
        </section>

        <div className="mt-6 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            <LevelProgressCard stats={data.stats} />
            <ContributionSummary calendar={data.calendar} />
          </div>
          <Card className="bg-surface/60">
            <CardContent className="p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-foreground">Achievements</h2>
                <AchievementCount achievements={data.achievements} />
              </div>
              <AchievementGrid achievements={data.achievements} />
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-xl border border-border/70 bg-surface/50 px-5 py-5 sm:flex-row">
          <div>
            <p className="font-pixel text-sm text-foreground">Want a city of your own?</p>
            <p className="mt-1 text-xs text-muted">
              Connect GitHub and build a world from your contribution year.
            </p>
          </div>
          <Button asChild>
            <Link href="/login">Connect GitHub</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Avatar({ avatarUrl, username }: { avatarUrl: string | null; username: string }) {
  if (!avatarUrl) {
    return (
      <span className="grid size-14 shrink-0 place-items-center rounded-xl border border-border bg-elevated font-pixel text-lg text-primary">
        {username.slice(0, 1).toUpperCase()}
      </span>
    );
  }

  return (
    <Image
      src={avatarUrl}
      alt={`${username}'s avatar`}
      width={56}
      height={56}
      className="size-14 shrink-0 rounded-xl border border-border bg-elevated object-cover"
    />
  );
}

function Unavailable({ username }: { username: string }) {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-2xl px-4 py-20 text-center sm:px-6">
        <Badge variant="gold" className="mb-4">
          Not configured
        </Badge>
        <h1 className="font-pixel text-2xl">City profiles need a database</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          This deployment cannot load {"@"}
          {username} yet. The demo city works without any configuration.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild variant="secondary">
            <Link href="/demo">Explore the demo</Link>
          </Button>
          <Button asChild>
            <Link href="/setup">Setup guide</Link>
          </Button>
        </div>
        <Button asChild variant="ghost" className="mt-6">
          <Link href="/">
            <ArrowLeft aria-hidden />
            Back home
          </Link>
        </Button>
      </main>
      <SiteFooter />
    </>
  );
}
