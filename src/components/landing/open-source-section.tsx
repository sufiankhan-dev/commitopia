import { Code2, GitPullRequest, Lightbulb, ServerCog } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  GITHUB_ISSUES_URL,
  GITHUB_LICENSE_URL,
  GITHUB_REPOSITORY_URL,
} from "@/lib/site";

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
    <section id="open-source" className="border-y border-border/60 bg-surface/30 py-16 sm:py-24">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <Badge variant="gold" className="mb-4">
            <Code2 aria-hidden />
            Open source
          </Badge>
          <h2 className="font-pixel text-2xl leading-tight sm:text-3xl">
            Built in the open, for developers
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            Commitopia is an MIT-licensed project. Read the source, self-host your own
            instance, or contribute a building, an achievement, or a new corner of the
            world.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
                <GithubIcon aria-hidden />
                View on GitHub
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={GITHUB_ISSUES_URL} target="_blank" rel="noreferrer noopener">
                <Lightbulb aria-hidden />
                Suggest a feature
              </a>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted">
            Released under the{" "}
            <a
              href={GITHUB_LICENSE_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="text-secondary underline decoration-border underline-offset-4 hover:text-foreground"
            >
              MIT license
            </a>
            .
          </p>
        </div>

        <div className="grid gap-3">
          {pillars.map((pillar) => (
            <Card key={pillar.title} className="bg-background/45">
              <CardContent className="flex items-start gap-4 p-4 sm:p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <pillar.icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{pillar.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {pillar.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
