import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "group/button relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold",
    "transition-[background-color,border-color,color,box-shadow,transform,filter] duration-200",
    "disabled:pointer-events-none disabled:opacity-50",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    "[&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-[linear-gradient(180deg,#8ee6a0_0%,#77d68b_58%,#5fbe76_100%)] text-[#08150d] shadow-[0_2px_0_#3f8f52,0_14px_30px_-18px_rgba(119,214,139,0.7),inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-[1.05] active:translate-y-px active:shadow-[0_1px_0_#3f8f52,inset_0_1px_0_rgba(255,255,255,0.25)]",
        secondary:
          "border border-border/90 bg-[linear-gradient(180deg,rgba(34,49,40,0.95),rgba(25,35,29,0.9))] text-foreground shadow-[inset_0_1px_0_rgba(241,245,238,0.06),0_12px_30px_-24px_rgba(0,0,0,0.9)] hover:border-primary/50 hover:bg-elevated",
        outline:
          "border border-primary/40 bg-primary/[0.04] text-primary hover:border-primary/70 hover:bg-primary/10",
        ghost: "text-muted hover:bg-elevated/80 hover:text-foreground",
        gold: "bg-[linear-gradient(180deg,#f7d78f_0%,#f2c66d_60%,#d9a94f_100%)] text-[#241a06] shadow-[0_2px_0_#a7803a,inset_0_1px_0_rgba(255,255,255,0.4)] hover:brightness-[1.04] active:translate-y-px active:shadow-none",
        danger: "border border-danger/30 bg-danger/12 text-danger hover:bg-danger/20",
      },
      size: {
        sm: "h-9 px-3.5 text-xs [&_svg]:size-3.5",
        md: "h-10 px-4",
        lg: "h-12 px-6 text-[15px]",
        icon: "size-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { buttonVariants };
