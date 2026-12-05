import { Compass } from "lucide-react";
import Link from "next/link";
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
        className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6"
      >
        <span className="grid size-14 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
          <Compass className="size-7" aria-hidden />
        </span>
        <p className="mt-5 font-pixel text-[10px] uppercase tracking-[0.2em] text-muted">
          404 · uncharted plot
        </p>
        <h1 className="mt-2 font-pixel text-2xl leading-tight sm:text-3xl">
          This part of the map is empty
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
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
      </main>
      <SiteFooter />
    </>
  );
}
