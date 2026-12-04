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
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
        <TriangleAlert className="size-7" aria-hidden />
      </span>
      <h1 className="mt-5 font-pixel text-2xl leading-tight">The city hit an error</h1>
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
    </main>
  );
}
