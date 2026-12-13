import { LayoutGrid } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { MobileNav } from "@/components/site/mobile-nav";
import { ScrollProgress } from "@/components/site/scroll-progress";
import { Button } from "@/components/ui/button";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

const links = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#features", label: "Features" },
  { href: "/#example", label: "Example city" },
  { href: GITHUB_REPOSITORY_URL, label: "Open source", external: true },
];

export function SiteHeader({ signedIn = false }: { signedIn?: boolean }) {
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
          {signedIn ? (
            <Button asChild size="sm">
              <Link href="/dashboard">
                <LayoutGrid aria-hidden />
                Open dashboard
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link href="/login">
                <GithubIcon aria-hidden />
                Connect GitHub
              </Link>
            </Button>
          )}

          <MobileNav />
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}
