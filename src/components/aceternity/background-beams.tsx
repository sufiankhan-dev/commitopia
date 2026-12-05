"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const BEAM_COUNT = 50;

/**
 * The original Aceternity "Background Beams" ships fifty hand-written paths.
 * They follow a fixed offset pattern, so Commitopia generates the same curves
 * deterministically. This also avoids `Math.random()` during render, which can
 * cause hydration mismatches.
 */
const beamPaths = Array.from({ length: BEAM_COUNT }, (_, index) => {
  const x = -380 + index * 7;
  const y = -189 - index * 8;
  return `M${x} ${y}C${x} ${y} ${x + 68} ${y + 405} ${x + 532} ${y + 532}C${x + 996} ${y + 659} ${x + 1064} ${y + 1064} ${x + 1064} ${y + 1064}`;
});

/**
 * Aceternity UI "Background Beams", adapted to Commitopia's green and gold.
 * Source: https://ui.aceternity.com/components/background-beams
 */
export function BackgroundBeams({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 flex h-full w-full items-center justify-center [mask-repeat:no-repeat] [mask-size:40px]",
        className,
      )}
    >
      <svg
        className="pointer-events-none absolute z-0 h-full w-full"
        width="100%"
        height="100%"
        viewBox="0 0 696 316"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d={beamPaths.join("")}
          stroke="url(#commitopia-beam-base)"
          strokeOpacity="0.08"
          strokeWidth="0.5"
        />
        {beamPaths.map((path, index) => (
          <motion.path
            key={`beam-${index}`}
            d={path}
            stroke={`url(#commitopia-beam-${index})`}
            strokeOpacity="0.42"
            strokeWidth="0.5"
          />
        ))}
        <defs>
          {beamPaths.map((_, index) => (
            <motion.linearGradient
              id={`commitopia-beam-${index}`}
              key={`beam-gradient-${index}`}
              initial={{ x1: "0%", x2: "0%", y1: "0%", y2: "0%" }}
              animate={
                reduceMotion
                  ? { x1: "0%", x2: "95%", y1: "0%", y2: "93%" }
                  : {
                      x1: ["0%", "100%"],
                      x2: ["0%", "95%"],
                      y1: ["0%", "100%"],
                      y2: ["0%", `${93 + (index % 8)}%`],
                    }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 10 + (index % 8),
                      ease: "easeInOut",
                      repeat: Number.POSITIVE_INFINITY,
                      delay: (index % 10) * 0.6,
                    }
              }
            >
              <stop stopColor="#77D68B" stopOpacity="0" />
              <stop stopColor="#77D68B" />
              <stop offset="32.5%" stopColor="#B3E8A8" />
              <stop offset="100%" stopColor="#F2C66D" stopOpacity="0" />
            </motion.linearGradient>
          ))}
          <radialGradient
            id="commitopia-beam-base"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(352 34) rotate(90) scale(555 1560.62)"
          >
            <stop offset="0.0666667" stopColor="#34443A" />
            <stop offset="0.243243" stopColor="#77D68B" />
            <stop offset="0.43594" stopColor="#F1F5EE" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
}
