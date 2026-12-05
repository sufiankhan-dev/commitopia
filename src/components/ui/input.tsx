import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border border-border/85 bg-background/65 px-3.5 py-2 text-sm text-foreground shadow-[inset_0_1px_0_rgba(241,245,238,0.03)] transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-muted/65 focus:border-primary/60 focus:bg-background/80 focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
