import { GithubIcon } from "@/components/icons/github-icon";
import { Logo } from "@/components/brand/logo";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { UserMenu } from "@/components/dashboard/user-menu";
import { ScrollProgress } from "@/components/site/scroll-progress";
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
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Logo href="/dashboard" />
          <DashboardNav />
        </div>

        <div className="flex items-center gap-2">
          <a
            href={GITHUB_REPOSITORY_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="hidden items-center gap-2 rounded-lg border border-border/80 px-3 py-2 text-xs font-medium text-muted transition-colors hover:border-primary/45 hover:text-foreground lg:inline-flex"
          >
            Open source
          </a>
          <a
            href={username ? `https://github.com/${encodeURIComponent(username)}` : "https://github.com"}
            target="_blank"
            rel="noreferrer noopener"
            className="hidden size-9 place-items-center rounded-lg border border-border/80 text-muted transition-colors hover:border-primary/45 hover:text-primary sm:grid"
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
      <ScrollProgress />
    </header>
  );
}
