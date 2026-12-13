import { ArrowLeft, ArrowUpRight, Sparkles } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Metadata } from "next";
import { Spotlight } from "@/components/aceternity/spotlight";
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
import { cityPublicPath, getPublicCityCached } from "@/lib/city/service";
import { isDatabaseConfigured } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

const loadPublicCity = cache(getPublicCityCached);

type PageProps = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { username } = await params;
  if (!isDatabaseConfigured()) {
    return { title: "City unavailable" };
  }

  let result: Awaited<ReturnType<typeof getPublicCityCached>>;
  try {
    result = await loadPublicCity(username);
  } catch {
    return { title: "City unavailable" };
  }

  if (result.status === "not_found") notFound();
  if (result.status === "pending") return { title: "City syncing" };

  return {
    title: `${result.data.username}'s city`,
    description: `Explore ${result.data.username}'s pixel art Commitopia city — level ${result.data.level}, ${formatNumber(result.data.totalContributions)} contributions.`,
    openGraph: {
      title: `${result.data.username}'s Commitopia city`,
      description: `Level ${result.data.level} · ${formatNumber(result.data.totalXP)} XP · ${formatNumber(result.data.totalContributions)} contributions`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${result.data.username}'s Commitopia city`,
      description: `Level ${result.data.level} · ${formatNumber(result.data.totalXP)} XP · ${formatNumber(result.data.totalContributions)} contributions`,
    },
  };
}

export default async function PublicCityPage({ params }: PageProps) {
  const { username } = await params;

  if (!isDatabaseConfigured()) {
    return <Unavailable username={username} />;
  }

  let result;
  try {
    result = await loadPublicCity(username);
  } catch (error) {
    // A configured deployment can still fail to reach the database. That is a
    // temporary outage, not a missing setup step, so say so instead of sending
    // the visitor to the configuration guide.
    console.error("Could not load public city", error instanceof Error ? error.message : error);
    return <LoadFailed username={username} />;
  }

  if (result.status === "not_found") notFound();

  const session = await getCurrentSession();
  const signedIn = Boolean(session);

  if (result.status === "pending") {
    return (
      <>
        <SiteHeader signedIn={signedIn} />
        <main
          id="main-content"
          className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6"
        >
          <span className="grid size-14 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
            <Sparkles className="size-6" aria-hidden />
          </span>
          <Badge variant="gold" className="mt-5">
            Syncing
          </Badge>
          <h1 className="mt-3 text-3xl font-medium tracking-tight">
            This city is still being built
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            The public profile exists, but no contribution data has been synced yet. Ask
            the owner to open their dashboard once, then check back.
          </p>
          <Button asChild className="mt-7" variant="secondary">
            <Link href="/">Back home</Link>
          </Button>
        </main>
        <SiteFooter />
      </>
    );
  }

  const data = result.data;

  return (
    <>
      <SiteHeader signedIn={signedIn} />
      <main id="main-content" className="relative w-full">
        <div className="relative overflow-hidden border-b border-border/60">
          <Spotlight className="-top-40 left-1/3 -translate-x-1/2" translateY={-520} duration={9} />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 city-grid-bg opacity-25 [mask-image:radial-gradient(ellipse_at_30%_0%,black,transparent_70%)]"
          />

          <div className="relative mx-auto w-full max-w-7xl px-4 pb-8 pt-8 sm:px-6 sm:pb-10 sm:pt-10">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden />
              Explore Commitopia
            </Link>

            <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-start gap-4">
                <Avatar avatarUrl={data.avatarUrl} username={data.username} />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-3xl font-medium leading-[1.05] tracking-[-0.03em] sm:text-4xl">
                      {data.cityName}
                    </h1>
                    <Badge variant="primary">Level {data.level}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    Built by{" "}
                    <span className="font-semibold text-foreground">{data.displayName}</span> ·{" "}
                    <span className="font-mono text-xs">@{data.username}</span>
                  </p>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="size-3 text-gold" aria-hidden />
                      {formatNumber(data.totalContributions)} contributions
                    </span>
                    <span className="size-1 rounded-full bg-border" aria-hidden />
                    <span>{formatNumber(data.totalXP)} XP</span>
                    <span className="size-1 rounded-full bg-border" aria-hidden />
                    <span>{formatNumber(data.stats.activeDays)} active days</span>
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
          </div>
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <section aria-label={`${data.username}'s city`}>
            <CityGame
              calendar={data.calendar}
              username={data.username}
              cityName={data.cityName}
              readOnly
              stats={data.stats}
            />
          </section>

          <section className="mt-4" aria-label="Player statistics">
            <StatsGrid stats={data.stats} />
          </section>

          <div className="mt-6 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="min-w-0 space-y-4">
              <LevelProgressCard stats={data.stats} />
              <ContributionSummary calendar={data.calendar} />
            </div>
            <Card className="min-w-0 bg-surface/60">
              <CardContent className="p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
                      Achievements
                    </h2>
                    <p className="mt-0.5 text-xs text-muted">
                      Milestones from {data.username}&apos;s city history.
                    </p>
                  </div>
                  <AchievementCount achievements={data.achievements} />
                </div>
                <AchievementGrid achievements={data.achievements} />
              </CardContent>
            </Card>
          </div>

          <div className="relative mt-8 overflow-hidden rounded-2xl border border-primary/20 bg-[linear-gradient(180deg,rgba(34,49,40,0.7),rgba(16,23,19,0.9))] px-5 py-6 sm:px-7">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 city-grid-bg opacity-20 [mask-image:radial-gradient(ellipse_at_80%_50%,black,transparent_75%)]"
            />
            <div className="relative flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="font-pixel text-[10px] uppercase tracking-[0.16em] text-primary">
                  Your turn
                </p>
                <p className="mt-1.5 text-lg font-medium tracking-tight text-foreground">
                  {signedIn ? "Your city is waiting" : "Want a city of your own?"}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {signedIn
                    ? "Head back to your dashboard to keep growing your skyline."
                    : "Connect GitHub and build a world from your contribution year."}
                </p>
              </div>
              <Button asChild>
                <Link href={signedIn ? "/dashboard" : "/login"}>
                  {signedIn ? "Open dashboard" : "Connect GitHub"}
                  <ArrowUpRight aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Avatar({ avatarUrl, username }: { avatarUrl: string | null; username: string }) {
  if (!avatarUrl) {
    return (
      <span className="grid size-16 shrink-0 place-items-center rounded-2xl border border-border/80 bg-elevated font-pixel text-xl text-primary shadow-[inset_0_1px_0_rgba(241,245,238,0.06)]">
        {username.slice(0, 1).toUpperCase()}
      </span>
    );
  }

  return (
    <span className="relative shrink-0 rounded-2xl border border-border/80 bg-elevated p-1">
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-1 rounded-[1.15rem] bg-primary/10 blur-md"
      />
      <Image
        src={avatarUrl}
        alt={`${username}'s avatar`}
        width={64}
        height={64}
        className="relative size-14 rounded-xl object-cover"
      />
    </span>
  );
}

function LoadFailed({ username }: { username: string }) {
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6"
      >
        <Badge variant="gold" className="mb-4">
          Temporarily unavailable
        </Badge>
        <h1 className="text-3xl font-medium tracking-tight">This city could not be loaded</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          Commitopia could not reach its database while looking up {"@"}
          {username}. The city itself is safe — please try again in a moment.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild variant="secondary">
            <Link href="/">Back home</Link>
          </Button>
          <Button asChild>
            <Link href={cityPublicPath(username)}>Try again</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Unavailable({ username }: { username: string }) {
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6"
      >
        <Badge variant="gold" className="mb-4">
          Not configured
        </Badge>
        <h1 className="text-3xl font-medium tracking-tight">City profiles need a database</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          This deployment cannot load {"@"}
          {username} yet. Add a PostgreSQL database and GitHub OAuth credentials to
          enable public city profiles.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild variant="secondary">
            <Link href="/">Back home</Link>
          </Button>
          <Button asChild>
            <Link href="/setup">Setup guide</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
