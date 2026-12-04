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
        "group inline-flex items-center gap-2.5 rounded-md outline-offset-4",
        className,
      )}
    >
      <span className="grid size-9 place-items-center rounded-md border border-border/80 bg-elevated/80 transition-colors group-hover:border-primary/45">
        <LogoMark />
      </span>
      {showWordmark ? (
        <span className="flex flex-col leading-none">
          <span className="font-pixel text-[13px] tracking-[0.16em] text-foreground">
            COMMITOPIA
          </span>
          <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.24em] text-muted">
            Build your world
          </span>
        </span>
      ) : null}
    </Link>
  );
}
