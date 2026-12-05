import { Code2, LayoutGrid, Map, Menu, Route, Star, X } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ScrollProgress } from "@/components/site/scroll-progress";
import { Button } from "@/components/ui/button";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

const links = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/#example", label: "Example city" },
  { href: GITHUB_REPOSITORY_URL, label: "Open source", external: true },
];

const mobileLinks = [
  { href: "/#how-it-works", label: "How it works", icon: Route },
  { href: "/#features", label: "Features", icon: LayoutGrid },
  { href: "/#example", label: "Example city", icon: Map },
  { href: GITHUB_REPOSITORY_URL, label: "Open source", icon: Code2, external: true },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/82 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((link) =>
            link.external ? (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer noopener"
                className="relative rounded-lg px-3 py-2 text-sm text-muted transition-colors after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-primary/70 after:transition-transform hover:text-foreground hover:after:scale-x-100"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="relative rounded-lg px-3 py-2 text-sm text-muted transition-colors after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-primary/70 after:transition-transform hover:text-foreground hover:after:scale-x-100"
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={GITHUB_REPOSITORY_URL}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="Open the Commitopia repository on GitHub"
            className="hidden size-9 place-items-center rounded-lg border border-border/80 text-muted transition-colors hover:border-primary/45 hover:text-primary sm:grid"
          >
            <GithubIcon className="size-4" aria-hidden />
          </a>
          <Button asChild variant="secondary" size="sm" className="hidden xl:inline-flex">
            <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
              <Star aria-hidden />
              Star on GitHub
            </a>
          </Button>
          <Button asChild size="sm">
            <Link href="/login">
              <GithubIcon aria-hidden />
              Connect GitHub
            </Link>
          </Button>

          <details className="group relative lg:hidden">
            <summary
              aria-label="Open navigation menu"
              className="grid size-9 cursor-pointer list-none place-items-center rounded-lg border border-border bg-elevated/80 text-muted transition-colors hover:border-primary/40 hover:text-foreground [&::-webkit-details-marker]:hidden"
            >
              <Menu className="size-4 group-open:hidden" aria-hidden />
              <X className="hidden size-4 group-open:block" aria-hidden />
            </summary>
            <div className="absolute right-0 top-11 z-50 w-64 rounded-2xl border border-border/90 bg-surface p-2 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95)]">
              <p className="px-2.5 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                Explore
              </p>
              {mobileLinks.map((link) => {
                const Icon = link.icon;
                const content = (
                  <>
                    <Icon className="size-4 text-primary" aria-hidden />
                    {link.label}
                  </>
                );
                return link.external ? (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted hover:bg-elevated hover:text-foreground"
                  >
                    {content}
                  </a>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted hover:bg-elevated hover:text-foreground"
                  >
                    {content}
                  </Link>
                );
              })}
              <div className="mt-1 border-t border-border/70 p-1 pt-2">
                <a
                  href={GITHUB_REPOSITORY_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted hover:bg-elevated hover:text-foreground"
                >
                  <Star className="size-4 text-gold" aria-hidden />
                  Star on GitHub
                </a>
              </div>
            </div>
          </details>
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}
