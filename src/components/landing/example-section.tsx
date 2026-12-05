import { CalendarDays, Flame, Trophy } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { GithubIcon } from "@/components/icons/github-icon";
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
    <section id="example" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <div className="relative order-2 overflow-hidden rounded-2xl border border-border bg-surface p-2 pixel-shadow lg:order-1">
          <div className="relative city-grid-bg overflow-hidden rounded-xl bg-[radial-gradient(ellipse_at_45%_40%,#223128_0%,#101713_75%)] p-2 sm:p-5">
            <Image
              src="/assets/previews/example-city.png"
              alt="A dense pixel art city skyline generated from a year of GitHub contributions"
              width={1200}
              height={900}
              sizes="(min-width: 1024px) 680px, 100vw"
              className="h-auto w-full drop-shadow-[0_14px_16px_rgba(0,0,0,0.45)]"
            />
            <div className="absolute left-3 top-3 rounded-md border border-border/80 bg-background/85 px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-muted backdrop-blur-sm">
              Illustrative skyline
            </div>
            <div className="absolute bottom-3 right-3">
              <Badge variant="gold">Level 42</Badge>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <p className="font-pixel text-[10px] uppercase tracking-[0.2em] text-primary">
            Example city
          </p>
          <h2 className="mt-3 font-pixel text-2xl leading-tight sm:text-3xl">
            A year of work, rendered as a neighborhood
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Dense weekdays become offices. Quiet weekends leave room for parks and trees.
            The single busiest day earns a landmark, so there is always something worth
            finding.
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-border/80 bg-background/50 px-3 py-2.5"
              >
                <dt className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-muted">
                  <stat.icon className="size-3 text-gold" aria-hidden />
                  {stat.label}
                </dt>
                <dd className="mt-1 font-pixel text-sm text-foreground">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/login">Build my city</Link>
            </Button>
            <Button asChild variant="outline">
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
