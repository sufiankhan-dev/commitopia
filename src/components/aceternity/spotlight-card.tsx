"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";
import type { ComponentProps, MouseEvent } from "react";
import { cn } from "@/lib/utils";

export interface SpotlightCardProps extends ComponentProps<"div"> {
  /** Radius of the cursor spotlight in pixels. */
  radius?: number;
  /** Tint painted under the cursor. */
  color?: string;
  /** Adds a slow rotating conic edge while hovered. */
  edgeGlow?: boolean;
}

/**
 * Aceternity UI "Card Spotlight", adapted to Commitopia.
 * Source: https://ui.aceternity.com/components/card-spotlight
 *
 * The original component layers a three.js canvas reveal effect. Commitopia
 * keeps the cursor-following radial mask only, which avoids shipping a WebGL
 * dependency for a decorative effect while preserving the interaction.
 */
export function SpotlightCard({
  children,
  className,
  radius = 360,
  color = "rgba(119, 214, 139, 0.14)",
  edgeGlow = true,
  ...props
}: SpotlightCardProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const reduceMotion = useReducedMotion();

  function handleMouseMove({ currentTarget, clientX, clientY }: MouseEvent<HTMLDivElement>) {
    if (reduceMotion) return;
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  const mask = useMotionTemplate`radial-gradient(${radius}px circle at ${mouseX}px ${mouseY}px, white, transparent 80%)`;

  return (
    <div
      className={cn(
        "group/spotlight relative overflow-hidden rounded-2xl border border-border/80 bg-surface/60",
        "shadow-[0_24px_60px_-44px_rgba(0,0,0,0.95)] transition-colors duration-300",
        "hover:border-primary/35",
        className,
      )}
      onMouseMove={handleMouseMove}
      {...props}
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -inset-px z-0 opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
        style={{
          backgroundColor: color,
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      />
      {edgeGlow ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-6 top-0 z-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100"
        />
      ) : null}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
