import { ArrowRight, Map, Sparkles } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Link from "next/link";
import { SpotlightCard } from "@/components/aceternity/spotlight-card";
import { SectionHeading } from "@/components/landing/section-heading";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

const steps = [
  {
    number: "01",
    icon: GithubIcon,
    title: "Connect GitHub",
    description:
      "Sign in with read-only profile access. Commitopia requests no repository permissions and never sees your source code.",
    detail: "One OAuth handshake",
  },
  {
    number: "02",
    icon: Map,
    title: "Your city is built",
    description:
      "Your contribution calendar becomes a deterministic 53 × 7 world. Quiet days become parks; busy days become towers.",
    detail: "Generated in seconds",
  },
  {
    number: "03",
    icon: Sparkles,
    title: "Explore & grow",
    description:
      "Pan across the skyline, inspect any day, earn XP and achievements, then share a snapshot with the world.",
    detail: "Yours to show off",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              From commit graph to
              <br className="hidden sm:block" /> <span className="text-gradient-soft">living skyline.</span>
            </>
          }
          description="Three steps, no configuration, and no fake data. Your city is drawn from the contribution calendar GitHub already keeps for you."
        />
        <Link
          href="/login"
          className="group inline-flex items-center gap-2 self-start rounded-xl border border-border/80 bg-surface/60 px-4 py-2.5 text-sm text-muted transition-colors hover:border-primary/45 hover:text-foreground lg:self-auto"
        >
          Start building
          <ArrowRight className="size-4 text-primary transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>

      <ol className="relative mt-12 grid gap-4 lg:grid-cols-3">
        <span
          aria-hidden
          className="pointer-events-none absolute left-0 right-0 top-12 hidden border-t border-dashed border-border/70 lg:block"
        />
        {steps.map((step, index) => (
          <li key={step.number} className="relative">
            <SpotlightCard className="h-full p-6">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl border border-border/80 bg-elevated/80 text-primary shadow-[inset_0_1px_0_rgba(241,245,238,0.06)]">
                  <step.icon className="size-5" aria-hidden />
                </span>
                <span className="font-pixel text-2xl text-border/80">{step.number}</span>
              </div>
              <h3 className="mt-6 text-lg font-medium tracking-tight text-foreground">{step.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{step.description}</p>
              <div className="mt-5 flex items-center gap-2 border-t border-border/60 pt-4">
                <span className="size-1.5 rounded-full bg-primary/80" aria-hidden />
                <span className="text-[11px] uppercase tracking-[0.14em] text-muted">{step.detail}</span>
                {index === steps.length - 1 ? (
                  <a
                    href={GITHUB_REPOSITORY_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="ml-auto text-[11px] font-medium text-primary hover:text-secondary"
                  >
                    See the code
                  </a>
                ) : null}
              </div>
            </SpotlightCard>
          </li>
        ))}
      </ol>
    </section>
  );
}
