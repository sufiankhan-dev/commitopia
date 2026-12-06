import { Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";

export default function Loading() {
  return (
    <>
      <SiteHeader />
      <main className="relative mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center overflow-hidden px-4 text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 city-grid-bg opacity-25 [mask-image:radial-gradient(ellipse_at_50%_40%,black,transparent_72%)]"
        />
        <div className="relative flex flex-col items-center">
          <span className="grid size-12 place-items-center rounded-2xl border border-primary/25 bg-primary/10">
            <Loader2 className="size-6 animate-spin text-primary" aria-hidden />
          </span>
          <p className="mt-4 font-pixel text-[10px] uppercase tracking-[0.18em] text-muted">
            Laying bricks…
          </p>
          <div className="mt-6 flex items-end gap-1.5" aria-hidden>
            {[14, 22, 10, 28, 18, 24, 12].map((height, index) => (
              <span
                key={`${height}-${index}`}
                className="w-2 animate-pulse rounded-t-sm bg-primary/30"
                style={{ height: `${height}px`, animationDelay: `${index * 90}ms` }}
              />
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
