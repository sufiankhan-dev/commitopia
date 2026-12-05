import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em]",
  {
    variants: {
      variant: {
        default: "border-border/90 bg-elevated/80 text-muted",
        primary: "border-primary/35 bg-primary/10 text-primary",
        gold: "border-gold/35 bg-gold/10 text-gold",
        muted: "border-border/70 bg-background/60 text-muted",
        danger: "border-danger/35 bg-danger/10 text-danger",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
