import { ArrowRight, Sparkles, Star } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Link from "next/link";
import { BackgroundBeams } from "@/components/aceternity/background-beams";
import { Spotlight } from "@/components/aceternity/spotlight";
import { Button } from "@/components/ui/button";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

export function CallToAction() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-20 pt-4 sm:px-6 sm:pb-28">
      <div className="relative overflow-hidden rounded-[2rem] border border-primary/20 bg-[linear-gradient(180deg,rgba(34,49,40,0.85),rgba(16,23,19,0.95))] px-6 py-16 text-center shadow-[0_50px_120px_-60px_rgba(0,0,0,0.95)] sm:px-10 sm:py-20">
        <BackgroundBeams className="opacity-70" />
        <Spotlight className="-top-24 left-1/2 -translate-x-1/2" translateY={-520} duration={9} />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 city-grid-bg opacity-25 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(180deg,transparent,rgba(16,23,19,0.9))]"
        />

        <div className="relative mx-auto max-w-2xl">
          <span className="inline-flex size-12 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold shadow-[0_0_30px_-10px_rgba(242,198,109,0.5)]">
            <Sparkles className="size-6" aria-hidden />
          </span>
          <p className="mt-6 font-pixel text-[10px] uppercase tracking-[0.2em] text-primary">
            Your plot is empty
          </p>
          <h2 className="mt-3 text-3xl font-medium leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl">
            Your skyline is <span className="text-gradient">waiting.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            Connect GitHub and see what a year of shipping looks like when it becomes a
            place. It takes about ten seconds.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="w-full sm:w-auto sm:min-w-48">
              <Link href="/login">
                <GithubIcon aria-hidden />
                Build my city
                <ArrowRight className="opacity-70 transition-transform duration-200 group-hover/button:translate-x-0.5" aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary" className="w-full sm:w-auto">
              <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
                <Star aria-hidden />
                Star on GitHub
              </a>
            </Button>
          </div>
          <p className="mt-5 text-xs text-muted">
            Open source, read-only, and yours to make private at any time.
          </p>
        </div>
      </div>
    </section>
  );
}
