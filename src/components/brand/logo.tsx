import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={cn("size-7 shrink-0", className)}
    >
      <rect x="1" y="11" width="1" height="3" fill="#77D68B" opacity="0.4" />
      <rect x="2" y="9" width="3" height="5" fill="#77D68B" />
      <rect x="2" y="10" width="1" height="1" fill="#223128" />
      <rect x="4" y="10" width="1" height="1" fill="#223128" />
      <rect x="6" y="6" width="4" height="8" fill="#B3E8A8" />
      <rect x="7" y="7" width="1" height="1" fill="#223128" />
      <rect x="9" y="7" width="1" height="1" fill="#223128" />
      <rect x="7" y="9" width="1" height="1" fill="#223128" />
      <rect x="9" y="9" width="1" height="1" fill="#223128" />
      <rect x="11" y="3" width="4" height="11" fill="#F2C66D" />
      <rect x="12" y="4" width="1" height="2" fill="#223128" />
      <rect x="14" y="4" width="1" height="2" fill="#223128" />
      <rect x="12" y="7" width="1" height="2" fill="#223128" />
      <rect x="14" y="7" width="1" height="2" fill="#223128" />
    </svg>
  );
}

export function Logo({
  href = "/",
  className,
  showWordmark = true,
}: {
  href?: string;
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label="Commitopia home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg outline-offset-4",
        className,
      )}
    >
      <span className="relative grid size-10 place-items-center rounded-xl border border-border/85 bg-[linear-gradient(180deg,#26382d,#19231d)] shadow-[inset_0_1px_0_rgba(241,245,238,0.07),0_8px_20px_-12px_rgba(0,0,0,0.8)] transition-colors group-hover:border-primary/50">
        <span
          aria-hidden
          className="absolute inset-0 rounded-xl bg-primary/15 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100"
        />
        <LogoMark className="relative size-7" />
      </span>
      {showWordmark ? (
        <span className="flex flex-col leading-none">
          <span className="font-pixel text-[13px] tracking-[0.16em] text-foreground">
            COMMITOPIA
          </span>
          <span className="mt-1.5 hidden text-[9px] font-medium uppercase tracking-[0.22em] text-muted sm:block">
            Your code builds your world
          </span>
        </span>
      ) : null}
    </Link>
  );
}
