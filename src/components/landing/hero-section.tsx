import { ArrowUpRight, Flame, Lock, MousePointerClick, Sparkles, Star, Trophy, ZoomIn } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Image from "next/image";
import Link from "next/link";
import { Spotlight } from "@/components/aceternity/spotlight";
import { TextGenerateEffect } from "@/components/aceternity/text-generate-effect";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

const quickFacts = [
  { icon: MousePointerClick, label: "Drag, zoom & inspect every day" },
  { icon: Sparkles, label: "XP, levels & achievements" },
  { icon: ZoomIn, label: "Shareable pixel snapshots" },
];

const heroStats = [
  { value: "53", label: "weeks mapped" },
  { value: "371", label: "city plots" },
  { value: "7", label: "building tiers" },
  { value: "100%", label: "your data" },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <Spotlight className="-top-40 left-0 md:-top-20 md:left-60" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 city-grid-bg opacity-35 [mask-image:radial-gradient(ellipse_at_50%_0%,black,transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent"
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12 lg:pb-24 lg:pt-24">
        <div className="max-w-xl">
          <div className="animate-fade-up">
            <Badge variant="primary" className="gap-2 py-1 pl-1.5 pr-2.5">
              <span className="relative flex size-4 items-center justify-center">
                <span className="absolute size-4 animate-ping rounded-full bg-primary/30" aria-hidden />
                <span className="size-1.5 rounded-full bg-primary" aria-hidden />
              </span>
              A GitHub-powered open-source city builder
            </Badge>
          </div>

          <TextGenerateEffect
            as="h1"
            words={"Your code builds\nyour world."}
            highlight={[4]}
            wordClassName="text-gradient"
            className="mt-6 animate-fade-up text-[2.6rem] font-medium leading-[0.98] tracking-[-0.045em] text-foreground sm:text-6xl lg:text-[3.25rem] xl:text-[4.35rem] [animation-delay:80ms]"
            staggerDuration={0.08}
          />

          <p className="mt-6 max-w-lg animate-fade-up text-base leading-relaxed text-muted [animation-delay:160ms] sm:text-lg">
            Connect GitHub and watch a year of commits become a cozy pixel art city.
            Every active day raises a building. Every streak lights up the skyline.
          </p>

          <div className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:220ms] sm:flex-row">
            <Button asChild size="lg" className="sm:min-w-52">
              <Link href="/login">
                <GithubIcon aria-hidden />
                Connect with GitHub
                <ArrowUpRight className="opacity-70 transition-transform duration-200 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5" aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
                <Star aria-hidden />
                View on GitHub
              </a>
            </Button>
          </div>

          <p className="mt-4 flex animate-fade-up items-center gap-2 text-xs text-muted [animation-delay:280ms]">
            <Lock className="size-3.5 text-primary" aria-hidden />
            Read-only profile access. We never request your repositories.
          </p>

          <ul className="mt-9 grid animate-fade-up gap-2.5 text-sm text-muted [animation-delay:340ms] sm:grid-cols-2 lg:grid-cols-1">
            {quickFacts.map((fact) => (
              <li key={fact.label} className="flex items-center gap-3">
                <span className="grid size-7 place-items-center rounded-lg border border-border/80 bg-elevated/70 text-primary shadow-[inset_0_1px_0_rgba(241,245,238,0.05)]">
                  <fact.icon className="size-3.5" aria-hidden />
                </span>
                {fact.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative animate-fade-up [animation-delay:140ms]">
          <div
            aria-hidden
            className="absolute -inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(ellipse_at_center,rgba(119,214,139,0.16),transparent_65%)] blur-2xl"
          />

          <div className="group relative rounded-[1.75rem] border border-border/80 bg-[linear-gradient(180deg,rgba(34,49,40,0.92),rgba(16,23,19,0.96))] p-1.5 shadow-[0_50px_120px_-50px_rgba(0,0,0,0.95)]">
            <div className="relative overflow-hidden rounded-[1.35rem] border border-border/70 bg-surface">
              <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-background/50 px-3.5 py-2.5">
                <div className="flex items-center gap-1.5" aria-hidden>
                  <span className="size-2 rounded-full bg-danger/70" />
                  <span className="size-2 rounded-full bg-gold/70" />
                  <span className="size-2 rounded-full bg-primary/70" />
                </div>
                <span className="truncate font-pixel text-[9px] uppercase tracking-[0.14em] text-muted">
                  commitopia://city/preview
                </span>
                <span className="hidden rounded-md border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-primary sm:inline-block">
                  Live preview
                </span>
              </div>

              <div className="scanlines city-canvas-bg relative px-2 py-3 sm:px-4 sm:py-5">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(119,214,139,0.06),transparent_35%,rgba(16,23,19,0.55))]"
                />
                <Image
                  src="/assets/previews/hero-city.png"
                  alt="Pixel art city with houses, shops, offices and skyscrapers built from GitHub contributions"
                  width={1500}
                  height={1000}
                  priority
                  sizes="(min-width: 1024px) 620px, 100vw"
                  className="relative h-auto w-full drop-shadow-[0_24px_26px_rgba(0,0,0,0.5)] transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 bg-background/40 px-4 py-3">
                <div>
                  <p className="font-pixel text-[11px] tracking-[0.08em] text-foreground">
                    EXAMPLE SKYLINE
                  </p>
                  <p className="mt-1 text-[11px] text-muted">53 weeks · 371 plots · 1 landmark</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="gold">7 tiers</Badge>
                  <Badge variant="primary">City hall</Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute -right-3 top-16 hidden animate-float rounded-xl border border-border/90 bg-elevated/95 px-3 py-2 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-sm sm:block">
            <p className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.16em] text-muted">
              <Flame className="size-3 text-gold" aria-hidden />
              Streak bonus
            </p>
            <p className="mt-0.5 font-pixel text-xs text-gold">+250 XP</p>
          </div>

          <div className="absolute -left-3 bottom-24 hidden rounded-xl border border-border/90 bg-elevated/95 px-3 py-2 shadow-[0_20px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-sm sm:block">
            <p className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.16em] text-muted">
              <Trophy className="size-3 text-primary" aria-hidden />
              Achievement
            </p>
            <p className="mt-0.5 font-pixel text-xs text-primary">First Brick</p>
          </div>

          <div className="absolute -bottom-3 right-8 hidden items-center gap-2 rounded-full border border-primary/25 bg-background/90 px-3 py-1.5 shadow-[0_16px_36px_-20px_rgba(0,0,0,0.9)] backdrop-blur-sm sm:flex">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden />
            <span className="font-pixel text-[9px] uppercase tracking-[0.16em] text-muted">
              Deterministic world
            </span>
          </div>
        </div>
      </div>

      <div className="relative border-y border-border/60 bg-surface/30">
        <dl className="mx-auto grid w-full max-w-7xl grid-cols-2 divide-x divide-border/50 px-4 sm:grid-cols-4 sm:px-6">
          {heroStats.map((stat) => (
            <div key={stat.label} className="group px-3 py-6 text-center transition-colors hover:bg-primary/[0.04] sm:px-5">
              <dd className="font-pixel text-xl text-foreground transition-colors group-hover:text-primary sm:text-2xl">
                {stat.value}
              </dd>
              <dt className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-muted">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
