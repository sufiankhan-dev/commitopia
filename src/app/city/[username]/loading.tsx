import { SiteHeader } from "@/components/site/site-header";

export default function Loading() {
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        aria-busy="true"
        aria-label="Loading city profile"
        className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10"
      >
        <div className="space-y-5">
          <div className="flex items-center gap-4">
            <div className="size-16 animate-pulse rounded-2xl border border-border/70 bg-elevated/70 motion-reduce:animate-none" />
            <div className="space-y-2">
              <div className="h-8 w-56 animate-pulse rounded-lg bg-elevated/70 motion-reduce:animate-none" />
              <div className="h-4 w-40 animate-pulse rounded bg-elevated/50 motion-reduce:animate-none" />
            </div>
          </div>

          <div className="h-[min(66vh,44rem)] animate-pulse rounded-[1.5rem] border border-border/70 bg-surface/40 motion-reduce:animate-none" />

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-20 animate-pulse rounded-xl border border-border/60 bg-surface/50 motion-reduce:animate-none"
              />
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
