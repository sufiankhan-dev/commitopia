"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SpotlightCard } from "@/components/aceternity/spotlight-card";

/**
 * Aceternity UI "Bento Grid", adapted to Commitopia's dark green surface.
 * Source: https://ui.aceternity.com/components/bento-grid
 */
export function BentoGrid({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto grid max-w-7xl grid-cols-1 gap-4 lg:auto-rows-[19rem] lg:grid-cols-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface BentoGridItemProps {
  className?: string;
  title?: ReactNode;
  description?: ReactNode;
  header?: ReactNode;
  icon?: ReactNode;
  footer?: ReactNode;
}

export function BentoGridItem({
  className,
  title,
  description,
  header,
  icon,
  footer,
}: BentoGridItemProps) {
  return (
    <SpotlightCard
      className={cn(
        "group/bento row-span-1 flex h-full flex-col justify-between p-5 sm:p-6",
        className,
      )}
    >
      {header ? <div className="relative">{header}</div> : null}
      <div className="relative mt-5">
        {icon ? <div className="mb-3">{icon}</div> : null}
        <h3 className="text-base font-semibold tracking-tight text-foreground">{title}</h3>
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{description}</p>
        {footer ? <div className="mt-4">{footer}</div> : null}
      </div>
    </SpotlightCard>
  );
}
