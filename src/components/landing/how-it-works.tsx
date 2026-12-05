import { ArrowRight, Map, Sparkles } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

const steps = [
  {
    number: "01",
    icon: GithubIcon,
    title: "Connect GitHub",
    description:
      "Sign in with read-only profile access. Commitopia requests no repository permissions and never sees your source code.",
  },
  {
    number: "02",
    icon: Map,
    title: "Your city is built",
    description:
      "Your contribution calendar becomes a deterministic 53 × 7 world. Quiet days become parks; busy days become towers.",
  },
  {
    number: "03",
    icon: Sparkles,
    title: "Explore & grow",
    description:
      "Pan across the skyline, inspect any day, earn XP and achievements, then share a snapshot with the world.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="max-w-2xl">
        <p className="font-pixel text-[10px] uppercase tracking-[0.2em] text-primary">
          How it works
        </p>
        <h2 className="mt-3 font-pixel text-2xl leading-tight sm:text-3xl">
          Three steps from commit graph to city block
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          No setup, no CSV exports and no dashboard archaeology. Your public contribution
          calendar is the only input.
        </p>
      </div>

      <div className="mt-9 grid gap-4 md:grid-cols-3">
        {steps.map((step) => (
          <Card key={step.number} className="group relative overflow-hidden bg-surface/70">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <step.icon className="size-5" aria-hidden />
                </span>
                <span className="font-pixel text-xs text-border transition-colors group-hover:text-primary/60">
                  {step.number}
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
            </CardContent>
            <div
              aria-hidden
              className="h-1 w-full bg-gradient-to-r from-primary/0 via-primary/30 to-primary/0 opacity-0 transition-opacity group-hover:opacity-100"
            />
          </Card>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-secondary"
        >
          Build my city
          <ArrowRight className="size-4" aria-hidden />
        </Link>
        <span className="text-xs text-muted">or</span>
        <a
          href={GITHUB_REPOSITORY_URL}
          target="_blank"
          rel="noreferrer noopener"
          className="text-sm text-muted underline decoration-border underline-offset-4 hover:text-foreground"
        >
          explore the source on GitHub
        </a>
      </div>
    </section>
  );
}
