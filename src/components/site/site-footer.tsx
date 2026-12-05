import Link from "next/link";
import { Star } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import {
  GITHUB_ISSUES_URL,
  GITHUB_LICENSE_URL,
  GITHUB_REPOSITORY_URL,
} from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-border/70 bg-[linear-gradient(180deg,rgba(25,35,29,0.35),rgba(16,23,19,0.92))]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 city-grid-bg opacity-20 [mask-image:radial-gradient(ellipse_at_50%_0%,black,transparent_70%)]"
      />
      <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            Commitopia turns a year of GitHub contributions into a cozy pixel art city
            you can explore, grow and share.
          </p>
          <p className="font-pixel text-[10px] uppercase tracking-[0.18em] text-primary/80">
            Your code builds your world.
          </p>
          <a
            href={GITHUB_REPOSITORY_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background/40 px-3 py-2 text-xs font-medium text-muted transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Star className="size-3.5 text-gold" aria-hidden />
            Star the repository
          </a>
        </div>

        <div>
          <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            Product
          </h2>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link className="text-muted transition-colors hover:text-foreground" href="/#how-it-works">
                How it works
              </Link>
            </li>
            <li>
              <Link className="text-muted transition-colors hover:text-foreground" href="/#features">
                Features
              </Link>
            </li>
            <li>
              <Link className="text-muted transition-colors hover:text-foreground" href="/#example">
                Example city
              </Link>
            </li>
            <li>
              <Link className="text-muted transition-colors hover:text-foreground" href="/dashboard">
                Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            Open source
          </h2>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a
                className="text-muted transition-colors hover:text-foreground"
                href={GITHUB_REPOSITORY_URL}
                target="_blank"
                rel="noreferrer noopener"
              >
                GitHub repository
              </a>
            </li>
            <li>
              <a
                className="text-muted transition-colors hover:text-foreground"
                href={GITHUB_ISSUES_URL}
                target="_blank"
                rel="noreferrer noopener"
              >
                Report an issue
              </a>
            </li>
            <li>
              <a
                className="text-muted transition-colors hover:text-foreground"
                href={GITHUB_LICENSE_URL}
                target="_blank"
                rel="noreferrer noopener"
              >
                MIT license
              </a>
            </li>
            <li>
              <Link className="text-muted transition-colors hover:text-foreground" href="/setup">
                Self-host guide
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
            Get started
          </h2>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link className="text-muted transition-colors hover:text-foreground" href="/login">
                Connect GitHub
              </Link>
            </li>
            <li>
              <Link className="text-muted transition-colors hover:text-foreground" href="/dashboard/city">
                My city
              </Link>
            </li>
            <li>
              <Link className="text-muted transition-colors hover:text-foreground" href="/setup">
                Setup guide
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-border/60">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} Commitopia. Open source under the MIT license.</p>
          <p className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(119,214,139,0.8)]" aria-hidden />
            Built with Next.js, Phaser and a lot of commits.
          </p>
        </div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none relative mx-auto w-full max-w-7xl select-none overflow-hidden px-4 sm:px-6"
      >
        <p className="translate-y-[18%] text-center font-pixel text-[clamp(2.4rem,10vw,8.5rem)] leading-none tracking-[0.08em] text-border/20">
          COMMITOPIA
        </p>
      </div>
    </footer>
  );
}
