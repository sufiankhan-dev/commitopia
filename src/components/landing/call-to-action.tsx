import { Sparkles, Star } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

export function CallToAction() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
      <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-elevated/70 px-6 py-12 text-center sm:px-10 sm:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 city-grid-bg opacity-45 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-2xl">
          <span className="inline-flex size-12 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
            <Sparkles className="size-6" aria-hidden />
          </span>
          <h2 className="mt-5 font-pixel text-2xl leading-tight sm:text-3xl">
            Your skyline is waiting
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            Connect GitHub and see what a year of shipping looks like when it becomes a
            place. It takes about ten seconds.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/login">
                <GithubIcon aria-hidden />
                Build my city
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
                <Star aria-hidden />
                Star on GitHub
              </a>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted">
            Open source, read-only, and yours to make private at any time.
          </p>
        </div>
      </div>
    </section>
  );
}
