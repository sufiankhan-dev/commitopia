"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Commitopia route error", error);
  }, [error]);

  return (
    <main className="relative mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center overflow-hidden px-4 py-16 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 city-grid-bg opacity-25 [mask-image:radial-gradient(ellipse_at_50%_40%,black,transparent_72%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 size-64 -translate-x-1/2 rounded-full bg-gold/[0.06] blur-3xl"
      />
      <div className="relative">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold shadow-[0_0_36px_-14px_rgba(242,198,109,0.6)]">
          <TriangleAlert className="size-6" aria-hidden />
        </span>
        <h1 className="mt-5 text-3xl font-medium tracking-tight sm:text-4xl">
          The city hit an error
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          Something went wrong while loading this page. Your data is safe. Try again, or
          head back to the dashboard.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Button onClick={reset}>
            <RotateCcw aria-hidden />
            Try again
          </Button>
          <Button asChild variant="secondary">
            <Link href="/dashboard">Dashboard</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/">Home</Link>
          </Button>
        </div>
        {error.digest ? (
          <p className="mt-6 font-mono text-[10px] text-muted/60">Reference: {error.digest}</p>
        ) : null}
      </div>
    </main>
  );
}
