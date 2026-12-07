import { CalendarDays, Flame, Trophy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { GithubIcon } from "@/components/icons/github-icon";
import { SectionHeading } from "@/components/landing/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

const stats = [
  { icon: CalendarDays, label: "Active days", value: "286" },
  { icon: Flame, label: "Longest streak", value: "32 days" },
  { icon: Trophy, label: "Achievements", value: "7 / 7" },
];

export function ExampleSection() {
  return (
    <section
      id="example"
      className="relative mx-auto w-full max-w-7xl overflow-x-clip px-4 py-20 sm:px-6 sm:py-28"
    >
      <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div className="relative order-2 lg:order-1">
          <div
            aria-hidden
            className="absolute -inset-6 -z-10 rounded-[3rem] bg-[radial-gradient(ellipse_at_50%_50%,rgba(242,198,109,0.1),transparent_68%)] blur-2xl"
          />
          <div className="relative overflow-hidden rounded-[1.75rem] border border-border/80 bg-surface p-1.5 shadow-[0_45px_110px_-50px_rgba(0,0,0,0.95)]">
            <div className="city-canvas-bg relative overflow-hidden rounded-[1.35rem] border border-border/60">
              <Image
                src="/assets/previews/example-city.png"
                alt="A dense pixel art city skyline generated from a year of GitHub contributions"
                width={1200}
                height={900}
                sizes="(min-width: 1024px) 680px, 100vw"
                className="h-auto w-full drop-shadow-[0_18px_20px_rgba(0,0,0,0.45)]"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(16,23,19,0.35),transparent_22%,transparent_70%,rgba(16,23,19,0.5))]"
              />

              <div className="absolute left-3 top-3 rounded-md border border-border/80 bg-background/85 px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-muted backdrop-blur-sm">
                Illustrative skyline
              </div>
              <div className="absolute right-3 top-3 flex items-center gap-1.5">
                <Badge variant="gold">Level 42</Badge>
              </div>

              <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/80 px-3 py-2 backdrop-blur-sm">
                <div className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                  <span className="font-pixel text-[9px] uppercase tracking-[0.14em] text-muted">
                    371 plots generated
                  </span>
                </div>
                <span className="text-[10px] text-muted">53 weeks · 7 rows</span>
              </div>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <SectionHeading
            eyebrow="Example city"
            title={
              <>
                A year of work,
                <br className="hidden sm:block" /> rendered as a{" "}
                <span className="text-gradient">neighborhood.</span>
              </>
            }
            description="Dense weekdays become offices. Quiet weekends leave room for parks and trees. The single busiest day earns a landmark, so there is always something worth finding."
          />

          <dl className="mt-8 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-border/80 bg-surface/50 px-3.5 py-3 shadow-[inset_0_1px_0_rgba(241,245,238,0.04)]"
              >
                <dt className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted">
                  <stat.icon className="size-3 text-gold" aria-hidden />
                  {stat.label}
                </dt>
                <dd className="mt-1.5 font-pixel text-sm text-foreground">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/login">Build my city</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
                <GithubIcon aria-hidden />
                View source
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
