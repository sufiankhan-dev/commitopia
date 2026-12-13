import { CheckCircle2, CircleAlert, ExternalLink, ShieldCheck, Terminal } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { GithubIcon } from "@/components/icons/github-icon";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { getConfigStatus } from "@/lib/server-env";
import { GITHUB_LICENSE_URL, GITHUB_REPOSITORY_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Setup",
  description: "Configure Commitopia with GitHub OAuth, Better Auth and a Neon database.",
};

// The status checklist reads process.env, so it must reflect the running
// deployment rather than whatever was present when the page was prerendered.
export const dynamic = "force-dynamic";

const envSnippet = `DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
NEXT_PUBLIC_APP_URL=http://localhost:3000`;

const requiredEnv = [
  {
    key: "DATABASE_URL",
    description: "PostgreSQL connection string from Neon (or any Postgres provider).",
  },
  {
    key: "BETTER_AUTH_SECRET",
    description: "A long random string used to sign sessions. Generate one with openssl rand -base64 32.",
  },
  {
    key: "GITHUB_CLIENT_ID",
    description: "OAuth app client ID from GitHub Developer Settings.",
  },
  {
    key: "GITHUB_CLIENT_SECRET",
    description: "OAuth app client secret. Server-side only; never expose it.",
  },
];

export default function SetupPage() {
  const status = getConfigStatus();

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-72 city-grid-bg opacity-25 [mask-image:radial-gradient(ellipse_at_50%_0%,black,transparent_75%)]"
        />

        <div className="relative max-w-2xl">
          <Badge variant={status.authReady ? "primary" : "gold"} className="mb-5">
            <span className="size-1.5 rounded-full bg-current" aria-hidden />
            {status.authReady ? "Configuration complete" : "Configuration required"}
          </Badge>
          <h1 className="text-4xl font-medium leading-[0.98] tracking-[-0.04em] sm:text-5xl">
            Set up real <span className="text-gradient">GitHub cities.</span>
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
            Commitopia needs a Postgres database and a GitHub OAuth app. Everything below
            is configured through environment variables — no secrets are ever sent to the
            browser. The project is open source, so you can also self-host your own
            instance.
          </p>
        </div>

        <div className="relative mt-10 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="bg-surface/60">
            <CardContent className="p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <span className="grid size-7 place-items-center rounded-lg border border-border/80 bg-elevated text-primary">
                  <Terminal className="size-3.5" aria-hidden />
                </span>
                Current status
              </h2>
              <ul className="mt-5 space-y-3">
                <StatusRow
                  ok={status.databaseReady}
                  label="PostgreSQL database"
                  detail={status.databaseReady ? "DATABASE_URL detected" : "DATABASE_URL missing"}
                />
                <StatusRow
                  ok={status.githubReady}
                  label="GitHub OAuth app"
                  detail={status.githubReady ? "Client ID and secret detected" : "GitHub credentials missing"}
                />
                <StatusRow
                  ok={status.authReady}
                  label="Better Auth"
                  detail={status.authReady ? "Sessions can be issued" : "Waiting on the values above"}
                />
              </ul>

              {status.missing.length > 0 ? (
                <div className="mt-5 rounded-xl border border-gold/30 bg-gold/[0.07] p-3.5">
                  <p className="flex items-center gap-2 text-xs font-semibold text-gold">
                    <CircleAlert className="size-3.5" aria-hidden />
                    Missing variables
                  </p>
                  <p className="mt-1.5 font-mono text-xs text-gold/85">
                    {status.missing.join(", ")}
                  </p>
                </div>
              ) : null}
              {status.recommended.length > 0 ? (
                <p className="mt-3 text-xs text-muted">
                  Recommended: <span className="font-mono">{status.recommended.join(", ")}</span>
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card className="bg-surface/60">
            <CardContent className="p-5 sm:p-6">
              <h2 className="text-sm font-semibold">Quick start</h2>
              <ol className="mt-5 space-y-5 text-sm text-muted">
                <li className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-md border border-border/80 bg-elevated font-pixel text-[10px] text-primary">
                    1
                  </span>
                  <div>
                    <span className="font-semibold text-foreground">Create an OAuth app</span>
                    <p className="mt-1 text-xs leading-relaxed">
                      Callback URL:{" "}
                      <code className="rounded bg-background px-1.5 py-0.5 font-mono text-[11px] text-secondary">
                        {status.appUrl}/api/auth/callback/github
                      </code>
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-md border border-border/80 bg-elevated font-pixel text-[10px] text-primary">
                    2
                  </span>
                  <div>
                    <span className="font-semibold text-foreground">Copy the env file</span>
                    <p className="mt-1 text-xs leading-relaxed">
                      Duplicate <code className="font-mono text-secondary">.env.example</code> to{" "}
                      <code className="font-mono text-secondary">.env.local</code> and fill in the
                      values.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-md border border-border/80 bg-elevated font-pixel text-[10px] text-primary">
                    3
                  </span>
                  <div>
                    <span className="font-semibold text-foreground">Apply migrations</span>
                    <p className="mt-1 text-xs leading-relaxed">
                      Run <code className="font-mono text-secondary">npm run db:migrate</code>, then
                      restart <code className="font-mono text-secondary">npm run dev</code>.
                    </p>
                  </div>
                </li>
              </ol>
              <div className="mt-6 flex flex-col gap-2">
                <Button asChild>
                  {status.authReady ? (
                    <Link href="/login">
                      <GithubIcon aria-hidden />
                      Connect GitHub
                    </Link>
                  ) : (
                    <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
                      <GithubIcon aria-hidden />
                      View the source
                    </a>
                  )}
                </Button>
                <Button asChild variant="outline">
                  <a
                    href="https://github.com/settings/developers"
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    GitHub Developer Settings
                    <ExternalLink aria-hidden />
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="relative mt-4 grid gap-4 lg:grid-cols-2">
          <Card className="bg-surface/60">
            <CardContent className="p-5 sm:p-6">
              <h2 className="text-sm font-semibold">Required environment</h2>
              <dl className="mt-4 space-y-2.5">
                {requiredEnv.map((entry) => (
                  <div
                    key={entry.key}
                    className="rounded-xl border border-border/70 bg-background/40 p-3.5"
                  >
                    <dt className="font-mono text-xs text-secondary">{entry.key}</dt>
                    <dd className="mt-1 text-xs leading-relaxed text-muted">{entry.description}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          <Card className="bg-surface/60">
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">.env.example</h2>
                <CopyButton value={envSnippet} label="Copy env" size="sm" />
              </div>
              <pre className="mt-4 overflow-x-auto rounded-xl border border-border/80 bg-[#0c120f] p-4 font-mono text-[11px] leading-relaxed text-muted">
                <code>{envSnippet}</code>
              </pre>
              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                <span>
                  Commitopia only requests <span className="text-secondary">read:user</span> and{" "}
                  <span className="text-secondary">user:email</span>. Repository scopes are never
                  requested.
                </span>
              </p>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Open source under the{" "}
                <a
                  href={GITHUB_LICENSE_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-secondary underline decoration-border underline-offset-4 hover:text-foreground"
                >
                  MIT license
                </a>
                .
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function StatusRow({
  ok,
  label,
  detail,
}: {
  ok: boolean;
  label: string;
  detail: string;
}) {
  return (
    <li className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/30 px-3.5 py-3">
      <span
        className={
          ok
            ? "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border border-primary/30 bg-primary/10 text-primary"
            : "mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border border-gold/30 bg-gold/10 text-gold"
        }
      >
        {ok ? (
          <CheckCircle2 className="size-3.5" aria-hidden />
        ) : (
          <CircleAlert className="size-3.5" aria-hidden />
        )}
      </span>
      <div>
        <p className="text-sm text-foreground">{label}</p>
        <p className="text-xs text-muted">{detail}</p>
      </div>
    </li>
  );
}
