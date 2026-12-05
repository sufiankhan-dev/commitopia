import { Lock, TriangleAlert } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginPanel } from "@/components/auth/login-panel";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getConfigStatus } from "@/lib/server-env";
import { getCurrentSession } from "@/lib/session";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Connect your GitHub account to build your Commitopia city.",
};

function safeCallbackUrl(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const config = getConfigStatus();
  const session = config.authReady ? await getCurrentSession() : null;
  if (session) redirect("/dashboard");

  const params = await searchParams;
  const callbackUrl = safeCallbackUrl(params.next);
  const oauthError = params.error === "github";

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-4xl items-center gap-8 md:grid-cols-2">
          <div>
            <p className="font-pixel text-[10px] uppercase tracking-[0.2em] text-primary">
              Connect GitHub
            </p>
            <h1 className="mt-3 font-pixel text-2xl leading-tight sm:text-3xl">
              Claim your city
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Sign in with GitHub to load your contribution calendar and generate a
              pixel art city that is uniquely yours. No repositories, no code, no noise.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-muted">
              <li className="flex gap-2.5">
                <Lock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                Only your public profile and contribution calendar are used.
              </li>
              <li className="flex gap-2.5">
                <GithubIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                Your GitHub access token never reaches the browser.
              </li>
              <li className="flex gap-2.5">
                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
                You can make your city private at any time.
              </li>
            </ul>
          </div>

          <Card className="bg-surface/85">
            <CardContent className="p-6">
              <div className="mb-5">
                <h2 className="text-base font-semibold text-foreground">Sign in to Commitopia</h2>
                <p className="mt-1 text-sm text-muted">
                  {config.authReady
                    ? "You will be redirected to GitHub to authorize read-only access."
                    : "GitHub authentication is not configured on this deployment yet."}
                </p>
              </div>

              {config.authReady ? (
                <>
                  {oauthError ? (
                    <p
                      role="alert"
                      className="mb-4 rounded-md border border-danger/35 bg-danger/10 px-3 py-2 text-xs text-danger"
                    >
                      GitHub sign in did not complete. Please try again.
                    </p>
                  ) : null}
                  <LoginPanel callbackUrl={callbackUrl} />
                </>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-md border border-gold/35 bg-gold/10 px-3 py-2.5 text-xs leading-relaxed text-gold">
                    This build is missing GitHub and database configuration. Add the
                    environment variables from the setup guide to enable sign in.
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button asChild variant="secondary">
                      <Link href="/setup">View setup instructions</Link>
                    </Button>
                    <Button asChild variant="outline">
                      <a href={GITHUB_REPOSITORY_URL} target="_blank" rel="noreferrer noopener">
                        <GithubIcon aria-hidden />
                        View the source
                      </a>
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
