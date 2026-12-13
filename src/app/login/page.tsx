import { Lock, ShieldCheck, TriangleAlert } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Spotlight } from "@/components/aceternity/spotlight";
import { LoginPanel } from "@/components/auth/login-panel";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Badge } from "@/components/ui/badge";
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
  if (!value) return "/dashboard";
  try {
    // Resolve against a fixed origin and compare: absolute URLs and
    // protocol-relative tricks like `/\\evil.com` fail the origin check.
    const base = "https://commitopia.local";
    const url = new URL(value, base);
    if (url.origin !== base) return "/dashboard";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/dashboard";
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; reauth?: string }>;
}) {
  const params = await searchParams;
  const callbackUrl = safeCallbackUrl(params.next);
  const oauthError = params.error === "github";
  const reauth = params.reauth === "1";

  const config = getConfigStatus();
  const session = config.authReady ? await getCurrentSession() : null;
  // Signed-in players normally go straight to the dashboard, but an explicit
  // reauthentication request must be allowed through so an expired GitHub
  // authorization can be refreshed.
  if (session && !reauth) redirect("/dashboard");

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="relative overflow-hidden">
        <Spotlight className="-top-40 left-1/2 -translate-x-1/2" translateY={-520} duration={9} />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 city-grid-bg opacity-30 [mask-image:radial-gradient(ellipse_at_50%_0%,black,transparent_70%)]"
        />

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <Badge variant="primary" className="mb-5">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden />
              {reauth ? "Refresh GitHub access" : "Step 1 of 2 · Connect GitHub"}
            </Badge>
            <h1 className="text-4xl font-medium leading-[0.98] tracking-[-0.04em] sm:text-5xl">
              {reauth ? (
                <>
                  Reconnect your <span className="text-gradient">city.</span>
                </>
              ) : (
                <>
                  Claim your <span className="text-gradient">city.</span>
                </>
              )}
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">
              {reauth
                ? "Your GitHub authorization has expired. Reconnect GitHub to sync new contributions and keep exploring your city."
                : "Sign in with GitHub to load your contribution calendar and generate a pixel art city that is uniquely yours. No repositories, no code, no noise."}
            </p>

            <ul className="mt-8 space-y-3">
              <li className="flex items-start gap-3 rounded-xl border border-border/70 bg-surface/40 p-3.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <Lock className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-[13px] font-medium text-foreground">Minimal permissions</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    Only your public profile and contribution calendar are used.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 rounded-xl border border-border/70 bg-surface/40 p-3.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                  <GithubIcon className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-[13px] font-medium text-foreground">Tokens stay server-side</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    Your GitHub access token never reaches the browser or the game.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 rounded-xl border border-border/70 bg-surface/40 p-3.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                  <ShieldCheck className="size-4" aria-hidden />
                </span>
                <div>
                  <p className="text-[13px] font-medium text-foreground">Private by default</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    You choose whether your city is public. It can be made private anytime.
                  </p>
                </div>
              </li>
            </ul>

            <div className="relative mt-8 hidden overflow-hidden rounded-xl border border-border/70 bg-surface/40 p-1.5 sm:block">
              <Image
                src="/assets/previews/hero-city.png"
                alt="Preview of a Commitopia pixel art city"
                width={900}
                height={600}
                sizes="(min-width: 1024px) 480px, 100vw"
                priority
                className="h-32 w-full rounded-lg object-cover object-center opacity-80"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-1.5 rounded-lg bg-[linear-gradient(90deg,rgba(16,23,19,0.65),transparent_45%)]"
              />
              <p className="absolute bottom-4 left-4 font-pixel text-[9px] uppercase tracking-[0.16em] text-secondary">
                Your skyline starts here
              </p>
            </div>
          </div>

          <Card className="surface-panel border-border/70 bg-surface/70">
            <CardContent className="p-6 sm:p-7">
              <div className="mb-5 flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-border/80 bg-elevated text-foreground">
                  <GithubIcon className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    {reauth ? "Reconnect GitHub" : "Sign in to Commitopia"}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {config.authReady
                      ? reauth
                        ? "Authorize GitHub again to replace your expired read-only token."
                        : "You will be redirected to GitHub to authorize read-only access."
                      : "GitHub authentication is not configured on this deployment yet."}
                  </p>
                </div>
              </div>

              {config.authReady ? (
                <>
                  {oauthError ? (
                    <p
                      role="alert"
                      className="mb-4 rounded-lg border border-danger/35 bg-danger/10 px-3 py-2 text-xs text-danger"
                    >
                      GitHub sign in did not complete. Please try again.
                    </p>
                  ) : null}
                  <LoginPanel
                    callbackUrl={callbackUrl}
                    reauth={reauth}
                    errorCallbackUrl={
                      reauth ? "/login?reauth=1&error=github" : "/login?error=github"
                    }
                  />
                </>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start gap-2 rounded-lg border border-gold/35 bg-gold/10 px-3 py-2.5 text-xs leading-relaxed text-gold">
                    <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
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
