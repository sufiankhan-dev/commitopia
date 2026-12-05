import { GithubIcon } from "@/components/icons/github-icon";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { UserMenu } from "@/components/dashboard/user-menu";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

export interface DashboardHeaderProps {
  name: string;
  email: string;
  image: string | null;
  username: string | null;
  isPublic: boolean;
}

export function DashboardHeader({ name, email, image, username, isPublic }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Logo href="/dashboard" />
          <nav aria-label="Dashboard" className="hidden items-center gap-1 md:flex">
            <Link
              href="/dashboard"
              className="rounded-md px-3 py-2 text-sm text-muted hover:bg-elevated hover:text-foreground"
            >
              Overview
            </Link>
            <Link
              href="/dashboard/city"
              className="rounded-md px-3 py-2 text-sm text-muted hover:bg-elevated hover:text-foreground"
            >
              My city
            </Link>
            <a
              href={GITHUB_REPOSITORY_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="rounded-md px-3 py-2 text-sm text-muted hover:bg-elevated hover:text-foreground"
            >
              Open source
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={username ? `https://github.com/${encodeURIComponent(username)}` : "https://github.com"}
            target="_blank"
            rel="noreferrer noopener"
            className="hidden size-9 place-items-center rounded-md border border-border text-muted hover:border-primary/40 hover:text-primary sm:grid"
            aria-label="Open GitHub profile"
          >
            <GithubIcon className="size-4" aria-hidden />
          </a>
          <UserMenu
            name={name}
            email={email}
            image={image}
            username={username}
            isPublic={isPublic}
          />
        </div>
      </div>
    </header>
  );
}
