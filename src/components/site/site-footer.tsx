import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import {
  GITHUB_ISSUES_URL,
  GITHUB_LICENSE_URL,
  GITHUB_REPOSITORY_URL,
} from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-surface/40">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            Commitopia turns a year of GitHub contributions into a cozy pixel art city
            you can explore, grow and share.
          </p>
          <p className="font-pixel text-[10px] uppercase tracking-[0.18em] text-primary/80">
            Your code builds your world.
          </p>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Explore
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link className="text-muted hover:text-foreground" href="/#how-it-works">
                How it works
              </Link>
            </li>
            <li>
              <Link className="text-muted hover:text-foreground" href="/#features">
                Features
              </Link>
            </li>
            <li>
              <Link className="text-muted hover:text-foreground" href="/#example">
                Example city
              </Link>
            </li>
            <li>
              <Link className="text-muted hover:text-foreground" href="/login">
                Connect GitHub
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Open source
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                className="text-muted hover:text-foreground"
                href={GITHUB_REPOSITORY_URL}
                target="_blank"
                rel="noreferrer noopener"
              >
                GitHub repository
              </a>
            </li>
            <li>
              <a
                className="text-muted hover:text-foreground"
                href={GITHUB_ISSUES_URL}
                target="_blank"
                rel="noreferrer noopener"
              >
                Report an issue
              </a>
            </li>
            <li>
              <a
                className="text-muted hover:text-foreground"
                href={GITHUB_LICENSE_URL}
                target="_blank"
                rel="noreferrer noopener"
              >
                MIT license
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            Get started
          </h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link className="text-muted hover:text-foreground" href="/login">
                Connect GitHub
              </Link>
            </li>
            <li>
              <Link className="text-muted hover:text-foreground" href="/dashboard">
                Dashboard
              </Link>
            </li>
            <li>
              <Link className="text-muted hover:text-foreground" href="/setup">
                Setup guide
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} Commitopia. Open source under the MIT license.</p>
          <p>Not affiliated with GitHub. Your contributions stay yours.</p>
        </div>
      </div>
    </footer>
  );
}
