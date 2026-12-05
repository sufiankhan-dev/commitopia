import { Compass } from "lucide-react";
import Link from "next/link";
import { Spotlight } from "@/components/aceternity/spotlight";
import { GithubIcon } from "@/components/icons/github-icon";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        className="relative mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center overflow-hidden px-4 py-20 text-center sm:px-6"
      >
        <Spotlight className="-top-40 left-1/2 -translate-x-1/2" translateY={-520} duration={10} />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 city-grid-bg opacity-25 [mask-image:radial-gradient(ellipse_at_50%_40%,black,transparent_72%)]"
        />
        <p
          aria-hidden
          className="pointer-events-none absolute select-none font-pixel text-[9rem] leading-none text-border/10 sm:text-[13rem]"
        >
          404
        </p>

        <div className="relative">
          <span className="grid size-14 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold shadow-[0_0_36px_-14px_rgba(242,198,109,0.6)]">
            <Compass className="size-6" aria-hidden />
          </span>
          <p className="mt-5 font-pixel text-[10px] uppercase tracking-[0.2em] text-muted">
            Uncharted plot
          </p>
          <h1 className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">
            This part of the map is empty
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
            The page you were looking for does not exist. It may be a private city, a moved
            route, or a plot that was never built.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link href="/">Back to Commitopia</Link>
            </Button>
            <Button asChild variant="secondary">
              <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
                <GithubIcon aria-hidden />
                View source
              </a>
            </Button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
