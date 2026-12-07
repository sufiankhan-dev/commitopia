import { CircleAlert, RefreshCw, ServerCog, TriangleAlert } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

export interface DashboardErrorProps {
  title: string;
  message: string;
  code: "AUTH" | "DATABASE" | "GITHUB" | "UNKNOWN";
}

export function DashboardError({ title, message, code }: DashboardErrorProps) {
  const Icon = code === "DATABASE" ? ServerCog : TriangleAlert;

  return (
    <div className="relative mx-auto max-w-2xl overflow-hidden rounded-2xl border border-gold/25 bg-surface/70 px-6 py-10 text-center shadow-[0_40px_100px_-60px_rgba(0,0,0,0.95)] sm:px-10 sm:py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 city-grid-bg opacity-25 [mask-image:radial-gradient(ellipse_at_50%_0%,black,transparent_70%)]"
      />
      <div className="relative">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold shadow-[0_0_36px_-14px_rgba(242,198,109,0.6)]">
          <Icon className="size-6" aria-hidden />
        </span>
        <Badge variant="gold" className="mt-5">
          {code === "GITHUB" ? "GitHub connection" : "Configuration"}
        </Badge>
        <h1 className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">{message}</p>

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          {code === "GITHUB" ? (
            <>
              <Button asChild>
                <Link href="/login?reauth=1&next=/dashboard">
                  <GithubIcon aria-hidden />
                  Reconnect GitHub
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <a href="/dashboard">
                  <RefreshCw aria-hidden />
                  Try again
                </a>
              </Button>
            </>
          ) : null}
          {code === "DATABASE" || code === "AUTH" ? (
            <Button asChild>
              <Link href="/setup">Open setup guide</Link>
            </Button>
          ) : null}
          {code === "UNKNOWN" ? (
            <Button asChild variant="secondary">
              <a href="/dashboard">
                <RefreshCw aria-hidden />
                Try again
              </a>
            </Button>
          ) : null}
          <Button asChild variant="ghost">
            <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
              <GithubIcon aria-hidden />
              View source
            </a>
          </Button>
        </div>

        {code === "GITHUB" ? (
          <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-muted">
            <CircleAlert className="size-3.5" aria-hidden />
            No contribution data is ever invented when GitHub fails.
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function DataWarning({
  message,
  reconnectHref,
}: {
  message: string;
  reconnectHref?: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-gold/30 bg-gold/[0.07] px-3.5 py-2.5 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex items-start gap-2.5">
        <CircleAlert className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
        <p className="text-xs leading-relaxed text-gold/90">{message}</p>
      </div>
      {reconnectHref ? (
        <Button asChild size="sm" variant="secondary" className="shrink-0">
          <Link href={reconnectHref}>
            <GithubIcon aria-hidden />
            Reconnect GitHub
          </Link>
        </Button>
      ) : null}
    </div>
  );
}
