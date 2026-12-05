import { CheckCircle2, CircleAlert, ExternalLink, Terminal } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { GithubIcon } from "@/components/icons/github-icon";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getConfigStatus } from "@/lib/server-env";
import { GITHUB_LICENSE_URL, GITHUB_REPOSITORY_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Setup",
  description: "Configure Commitopia with GitHub OAuth, Better Auth and a Neon database.",
};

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
      <main id="main-content" className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="max-w-2xl">
          <Badge variant={status.authReady ? "primary" : "gold"} className="mb-4">
            {status.authReady ? "Configuration complete" : "Configuration required"}
          </Badge>
          <h1 className="font-pixel text-2xl leading-tight sm:text-3xl">
            Set up real GitHub cities
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Commitopia needs a Postgres database and a GitHub OAuth app. Everything below
            is configured through environment variables — no secrets are ever sent to the
            browser. The project is open source, so you can also self-host your own
            instance.
          </p>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <Card>
            <CardContent className="p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Terminal className="size-4 text-primary" aria-hidden />
                Current status
              </h2>
              <ul className="mt-4 space-y-3">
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
                <div className="mt-5 rounded-lg border border-gold/30 bg-gold/8 p-3">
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

          <Card className="bg-surface/80">
            <CardContent className="p-5 sm:p-6">
              <h2 className="text-sm font-semibold">Quick start</h2>
              <ol className="mt-4 space-y-4 text-sm text-muted">
                <li>
                  <span className="font-semibold text-foreground">1. Create an OAuth app</span>
                  <p className="mt-1 text-xs leading-relaxed">
                    Callback URL:{" "}
                    <code className="rounded bg-background px-1.5 py-0.5 font-mono text-[11px] text-secondary">
                      {status.appUrl}/api/auth/callback/github
                    </code>
                  </p>
                </li>
                <li>
                  <span className="font-semibold text-foreground">2. Copy the env file</span>
                  <p className="mt-1 text-xs leading-relaxed">
                    Duplicate <code className="font-mono text-secondary">.env.example</code> to{" "}
                    <code className="font-mono text-secondary">.env.local</code> and fill in the
                    values.
                  </p>
                </li>
                <li>
                  <span className="font-semibold text-foreground">3. Apply migrations</span>
                  <p className="mt-1 text-xs leading-relaxed">
                    Run <code className="font-mono text-secondary">npm run db:migrate</code>, then
                    restart <code className="font-mono text-secondary">npm run dev</code>.
                  </p>
                </li>
              </ol>
              <div className="mt-5 flex flex-col gap-2">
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

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardContent className="p-5 sm:p-6">
              <h2 className="text-sm font-semibold">Required environment</h2>
              <dl className="mt-4 space-y-3">
                {requiredEnv.map((entry) => (
                  <div key={entry.key} className="rounded-md border border-border/70 bg-background/50 p-3">
                    <dt className="font-mono text-xs text-secondary">{entry.key}</dt>
                    <dd className="mt-1 text-xs leading-relaxed text-muted">{entry.description}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 sm:p-6">
              <h2 className="text-sm font-semibold">.env.example</h2>
              <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-background p-4 font-mono text-[11px] leading-relaxed text-muted">
                <code>{envSnippet}</code>
              </pre>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Commitopia only requests <span className="text-secondary">read:user</span> and{" "}
                <span className="text-secondary">user:email</span>. Repository scopes are never
                requested.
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
    <li className="flex items-start gap-3">
      {ok ? (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      ) : (
        <CircleAlert className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
      )}
      <div>
        <p className="text-sm text-foreground">{label}</p>
        <p className="text-xs text-muted">{detail}</p>
      </div>
    </li>
  );
}
