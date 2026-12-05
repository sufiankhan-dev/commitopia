"use client";

import { motion, stagger, useAnimate, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

export interface TextGenerateEffectProps {
  /** Words separated by spaces. Use `\n` to force a line break. */
  words: string;
  className?: string;
  wordClassName?: string;
  /** Word indexes that receive `wordClassName` (for example, the final word). */
  highlight?: number[];
  filter?: boolean;
  duration?: number;
  staggerDuration?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
}

/**
 * Aceternity UI "Text Generate Effect", adapted to Commitopia.
 * Source: https://ui.aceternity.com/components/text-generate-effect
 *
 * Supports explicit line breaks so a headline can keep a deliberate shape.
 * Motion is skipped entirely when the visitor prefers reduced motion.
 */
export function TextGenerateEffect({
  words,
  className,
  wordClassName,
  highlight = [],
  filter = true,
  duration = 0.5,
  staggerDuration = 0.07,
  as: Tag = "div",
}: TextGenerateEffectProps) {
  const [scope, animate] = useAnimate();
  const reduceMotion = useReducedMotion();
  const lines = words.split("\n").map((line) => line.split(" "));
  const highlighted = new Set(highlight);

  useEffect(() => {
    if (reduceMotion || !scope.current) return;

    void animate(
      "[data-word]",
      {
        opacity: 1,
        filter: filter ? "blur(0px)" : "none",
        y: 0,
      },
      {
        duration,
        delay: stagger(staggerDuration),
        ease: [0.22, 1, 0.36, 1],
      },
    );
  }, [animate, duration, filter, reduceMotion, scope, staggerDuration]);

  let wordIndex = 0;

  return (
    <Tag className={cn("text-balance", className)}>
      <span ref={scope} className="inline">
        {lines.map((line, lineIndex) => (
          <span key={`line-${lineIndex}`} className="block">
            {line.map((word, indexInLine) => {
              const index = wordIndex;
              wordIndex += 1;
              return (
                <motion.span
                  key={`${word}-${index}`}
                  data-word
                  className={cn(
                    "inline-block",
                    reduceMotion ? "opacity-100" : "opacity-0",
                    highlighted.has(index) && wordClassName,
                  )}
                  style={{
                    filter: filter && !reduceMotion ? "blur(9px)" : "none",
                    y: reduceMotion ? 0 : 8,
                  }}
                >
                  {word}
                  {indexInLine < line.length - 1 ? "\u00A0" : ""}
                </motion.span>
              );
            })}
          </span>
        ))}
      </span>
    </Tag>
  );
}
