import { Lock, MousePointerClick, Sparkles, Star, ZoomIn } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

const quickFacts = [
  { icon: MousePointerClick, label: "Drag, zoom & inspect every day" },
  { icon: Sparkles, label: "XP, levels & achievements" },
  { icon: ZoomIn, label: "Shareable pixel snapshots" },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 city-grid-bg opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[28rem] w-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10 lg:pt-20">
        <div className="animate-fade-up">
          <Badge variant="primary" className="mb-5">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden />
            A GitHub-powered open-source city builder
          </Badge>

          <h1 className="font-pixel text-[2rem] leading-[1.18] tracking-tight sm:text-5xl lg:text-[3.35rem]">
            Your code
            <br />
            builds your{" "}
            <span className="relative inline-block text-primary">
              world
              <span
                aria-hidden
                className="absolute -bottom-1 left-0 h-1 w-full bg-primary/40 [mask-image:linear-gradient(90deg,black_60%,transparent)]"
              />
            </span>
            .
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
            Connect GitHub and watch a year of commits become a cozy pixel art city.
            Every active day raises a building. Every streak lights up the skyline.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="sm:min-w-48">
              <Link href="/login">
                <GithubIcon aria-hidden />
                Connect with GitHub
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
                <Star aria-hidden />
                View on GitHub
              </a>
            </Button>
          </div>

          <p className="mt-4 flex items-center gap-2 text-xs text-muted">
            <Lock className="size-3.5 text-primary" aria-hidden />
            Read-only profile access. We never request your repositories.
          </p>

          <ul className="mt-8 grid gap-2.5 text-sm text-muted sm:grid-cols-2 lg:grid-cols-1">
            {quickFacts.map((fact) => (
              <li key={fact.label} className="flex items-center gap-2.5">
                <span className="grid size-6 place-items-center rounded border border-border bg-elevated text-primary">
                  <fact.icon className="size-3.5" aria-hidden />
                </span>
                {fact.label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative animate-fade-up [animation-delay:120ms]">
          <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-primary/5 blur-2xl" aria-hidden />
          <div className="relative overflow-hidden rounded-2xl border border-border bg-surface pixel-shadow">
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5">
              <div className="flex items-center gap-1.5" aria-hidden>
                <span className="size-2 rounded-full bg-danger/70" />
                <span className="size-2 rounded-full bg-gold/70" />
                <span className="size-2 rounded-full bg-primary/70" />
              </div>
              <span className="font-pixel text-[10px] uppercase tracking-[0.16em] text-muted">
                example skyline
              </span>
              <span className="rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-primary">
                Preview
              </span>
            </div>

            <div className="relative city-grid-bg bg-[radial-gradient(ellipse_at_50%_35%,#223128_0%,#101713_72%)] px-2 py-4 sm:px-4 sm:py-6">
              <Image
                src="/assets/previews/hero-city.png"
                alt="Pixel art city with houses, shops, offices and skyscrapers built from GitHub contributions"
                width={1500}
                height={1000}
                priority
                sizes="(min-width: 1024px) 560px, 100vw"
                className="h-auto w-full drop-shadow-[0_18px_18px_rgba(0,0,0,0.45)]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-4 py-3">
              <div>
                <p className="font-pixel text-xs text-foreground">Example skyline</p>
                <p className="text-[11px] text-muted">53 weeks · 371 plots</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="gold">7 tiers</Badge>
                <Badge variant="primary">1 landmark</Badge>
              </div>
            </div>
          </div>

          <div className="absolute -right-2 -top-4 hidden animate-float rounded-lg border border-border bg-elevated/95 px-3 py-2 shadow-lg backdrop-blur-sm sm:block">
            <p className="text-[9px] uppercase tracking-[0.16em] text-muted">Open source</p>
            <p className="font-pixel text-xs text-primary">MIT licensed</p>
          </div>

          <div className="absolute -bottom-4 -left-2 hidden rounded-lg border border-border bg-elevated/95 px-3 py-2 shadow-lg backdrop-blur-sm sm:block">
            <p className="text-[9px] uppercase tracking-[0.16em] text-muted">Landmark found</p>
            <p className="font-pixel text-xs text-gold">City Hall</p>
          </div>
        </div>
      </div>

      <div className="relative border-y border-border/60 bg-surface/40">
        <dl className="mx-auto grid w-full max-w-6xl grid-cols-2 divide-x divide-border/60 px-4 sm:grid-cols-4 sm:px-6">
          {[
            ["53", "weeks mapped"],
            ["371", "city plots"],
            ["7", "building tiers"],
            ["100%", "your data"],
          ].map(([value, label]) => (
            <div key={label} className="px-2 py-5 text-center sm:px-4">
              <dt className="text-[10px] uppercase tracking-[0.14em] text-muted">{label}</dt>
              <dd className="mt-1 font-pixel text-lg text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
