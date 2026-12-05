import { cn } from "@/lib/utils";

export interface ProgressProps {
  value: number;
  max?: number;
  label?: string;
  className?: string;
  barClassName?: string;
}

export function Progress({ value, max = 100, label, className, barClassName }: ProgressProps) {
  const safeMax = max <= 0 ? 100 : max;
  const percent = Math.min(100, Math.max(0, (value / safeMax) * 100));

  return (
    <div className={cn("w-full", className)}>
      {label ? (
        <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
          <span>{label}</span>
          <span className="text-secondary">{Math.round(percent)}%</span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.round(value)}
        aria-label={label ?? "Progress"}
        className="h-2.5 w-full overflow-hidden rounded-full border border-border/80 bg-background/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]"
      >
        <div
          className={cn(
            "h-full rounded-full bg-[linear-gradient(90deg,#5fbe76,#77d68b_55%,#b3e8a8)] shadow-[0_0_12px_rgba(119,214,139,0.45)] transition-[width] duration-700 ease-out",
            barClassName,
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
