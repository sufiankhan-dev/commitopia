"use client";

import { Loader2 } from "lucide-react";
import { GithubIcon } from "@/components/icons/github-icon";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function LoginPanel({
  callbackUrl,
  errorCallbackUrl = "/login?error=github",
  reauth = false,
}: {
  callbackUrl: string;
  errorCallbackUrl?: string;
  reauth?: boolean;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setPending(true);
    setError(null);
    try {
      const result = await authClient.signIn.social({
        provider: "github",
        callbackURL: callbackUrl,
        errorCallbackURL: errorCallbackUrl,
      });
      if (result.error) {
        setError(result.error.message ?? "GitHub sign in could not be started.");
        setPending(false);
      }
    } catch (signInError) {
      console.error("GitHub sign in failed", signInError);
      setError("GitHub sign in could not be started. Please try again.");
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <Button
        size="lg"
        className="w-full"
        onClick={() => void signIn()}
        disabled={pending}
      >
        {pending ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : (
          <GithubIcon aria-hidden />
        )}
        {pending ? "Opening GitHub…" : reauth ? "Reconnect GitHub" : "Continue with GitHub"}
      </Button>
      {error ? (
        <p role="alert" className="rounded-md border border-danger/35 bg-danger/10 px-3 py-2 text-xs text-danger">
          {error}
        </p>
      ) : null}
      <p className="text-center text-xs leading-relaxed text-muted">
        Commitopia requests read-only access to your public profile and contribution
        calendar. Repositories are never requested or read.
      </p>
    </div>
  );
}
