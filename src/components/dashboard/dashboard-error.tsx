import { CircleAlert, RefreshCw, ServerCog, TriangleAlert } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

export interface DashboardErrorProps {
  title: string;
  message: string;
  code: "AUTH" | "DATABASE" | "GITHUB" | "UNKNOWN";
}

export function DashboardError({ title, message, code }: DashboardErrorProps) {
  const Icon = code === "DATABASE" ? ServerCog : TriangleAlert;

  return (
    <Card className="mx-auto max-w-2xl border-gold/30 bg-surface/80">
      <CardContent className="p-6 text-center sm:p-8">
        <span className="mx-auto grid size-12 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
          <Icon className="size-6" aria-hidden />
        </span>
        <Badge variant="gold" className="mt-4">
          {code === "GITHUB" ? "GitHub connection" : "Configuration"}
        </Badge>
        <h1 className="mt-3 font-pixel text-xl leading-tight">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">{message}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {code === "GITHUB" ? (
            <>
              <Button asChild variant="secondary">
                <Link href="/login?next=/dashboard">
                  <GithubIcon aria-hidden />
                  Reconnect GitHub
                </Link>
              </Button>
              <Button asChild variant="outline">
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
          <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-muted">
            <CircleAlert className="size-3.5" aria-hidden />
            No contribution data is ever invented when GitHub fails.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function DataWarning({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-gold/35 bg-gold/10 px-3.5 py-2.5">
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
      <p className="text-xs leading-relaxed text-gold/90">{message}</p>
    </div>
  );
}
