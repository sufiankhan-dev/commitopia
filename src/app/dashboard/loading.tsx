export default function Loading() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading your city">
      <div className="flex items-center justify-between gap-4">
        <div className="h-9 w-52 animate-pulse rounded-lg bg-elevated/70 motion-reduce:animate-none" />
        <div className="h-9 w-32 animate-pulse rounded-lg bg-elevated/60 motion-reduce:animate-none" />
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-20 animate-pulse rounded-xl border border-border/60 bg-surface/50 motion-reduce:animate-none"
          />
        ))}
      </div>

      <div className="h-[min(66vh,44rem)] animate-pulse rounded-[1.5rem] border border-border/70 bg-surface/40 motion-reduce:animate-none" />
    </div>
  );
}
