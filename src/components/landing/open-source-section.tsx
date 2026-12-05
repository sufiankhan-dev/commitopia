import { Code2, GitPullRequest, Lightbulb, ServerCog, Terminal } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import { SectionHeading } from "@/components/landing/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import {
  GITHUB_ISSUES_URL,
  GITHUB_LICENSE_URL,
  GITHUB_REPOSITORY_URL,
} from "@/lib/site";

const cloneCommand = "git clone https://github.com/sufiankhan-dev/commitopia.git";

const pillars = [
  {
    icon: Code2,
    title: "MIT licensed",
    description:
      "Every line is public. Fork it, remix the art, or ship your own version of the city.",
  },
  {
    icon: ServerCog,
    title: "Self-hostable",
    description:
      "Run Commitopia locally or deploy it to Vercel with your own Neon database and GitHub OAuth app.",
  },
  {
    icon: GitPullRequest,
    title: "Built in the open",
    description:
      "Issues, ideas and pull requests are welcome. The roadmap and the code live in the same place.",
  },
];

export function OpenSourceSection() {
  return (
    <section id="open-source" className="relative border-y border-border/60 bg-surface/25 py-20 sm:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 city-grid-bg opacity-15 [mask-image:radial-gradient(ellipse_at_70%_50%,black,transparent_75%)]"
      />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div>
          <Badge variant="gold" className="mb-5">
            <Code2 aria-hidden />
            Open source
          </Badge>
          <SectionHeading
            title={
              <>
                Built in the open,
                <br className="hidden sm:block" /> for developers.
              </>
            }
            description="Commitopia is an MIT-licensed project. Read the source, self-host your own instance, or contribute a building, an achievement, or a new corner of the world."
          />
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
                <GithubIcon aria-hidden />
                View on GitHub
              </a>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={GITHUB_ISSUES_URL} target="_blank" rel="noreferrer noopener">
                <Lightbulb aria-hidden />
                Suggest a feature
              </a>
            </Button>
          </div>
          <p className="mt-5 text-xs text-muted">
            Released under the{" "}
            <a
              href={GITHUB_LICENSE_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="text-secondary underline decoration-border underline-offset-4 hover:text-foreground"
            >
              MIT license
            </a>
            . No lock-in, no proprietary pieces.
          </p>
        </div>

        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-[#0c120f] shadow-[0_35px_80px_-40px_rgba(0,0,0,0.95)]">
            <div className="flex items-center justify-between gap-3 border-b border-border/60 bg-surface/60 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Terminal className="size-3.5 text-primary" aria-hidden />
                <span className="font-pixel text-[9px] uppercase tracking-[0.16em] text-muted">
                  quick start
                </span>
              </div>
              <CopyButton value={cloneCommand} label="Copy clone" />
            </div>
            <div className="space-y-3 p-4 font-mono text-[12px] leading-relaxed sm:p-5 sm:text-[13px]">
              <div className="flex gap-3">
                <span className="select-none text-primary/70">$</span>
                <span className="break-all text-foreground">{cloneCommand}</span>
              </div>
              <div className="flex gap-3">
                <span className="select-none text-primary/70">$</span>
                <span className="text-muted">cd commitopia &amp;&amp; npm install</span>
              </div>
              <div className="flex gap-3">
                <span className="select-none text-primary/70">$</span>
                <span className="text-muted">cp .env.example .env.local</span>
              </div>
              <div className="flex gap-3">
                <span className="select-none text-primary/70">$</span>
                <span className="text-muted">
                  npm run db:migrate <span className="text-border"># then</span> npm run dev
                </span>
              </div>
              <div className="flex items-center gap-2 border-t border-border/50 pt-3 text-[11px] text-primary/80">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                Ready on http://localhost:3000
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-xl border border-border/70 bg-background/40 p-4 transition-colors hover:border-primary/35"
              >
                <span className="grid size-8 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <pillar.icon className="size-4" aria-hidden />
                </span>
                <h3 className="mt-3 text-[13px] font-semibold text-foreground">{pillar.title}</h3>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
