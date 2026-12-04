import { Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";

export default function Loading() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center px-4 text-center">
        <Loader2 className="size-7 animate-spin text-primary" aria-hidden />
        <p className="mt-3 font-pixel text-xs uppercase tracking-[0.16em] text-muted">
          Laying bricks…
        </p>
      </main>
    </>
  );
}
