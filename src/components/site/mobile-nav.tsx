"use client";

import { Code2, LayoutGrid, Map, Menu, Route, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { GITHUB_REPOSITORY_URL } from "@/lib/site";

const links = [
  { href: "/#how-it-works", label: "How it works", icon: Route },
  { href: "/#features", label: "Features", icon: LayoutGrid },
  { href: "/#example", label: "Example city", icon: Map },
  { href: GITHUB_REPOSITORY_URL, label: "Open source", icon: Code2, external: true },
];

/**
 * A native `<details>` disclosure is great for a no-JS menu, but it stays open
 * after navigating. This wrapper closes it on route changes, link taps,
 * outside clicks and Escape.
 */
export function MobileNav() {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  function close() {
    if (detailsRef.current) detailsRef.current.open = false;
  }

  useEffect(() => {
    close();
  }, [pathname]);

  useEffect(() => {
    const details = detailsRef.current;
    if (!details) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!details.open) return;
      if (!details.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <details ref={detailsRef} className="group relative lg:hidden">
      <summary
        aria-label="Open navigation menu"
        className="grid size-9 cursor-pointer list-none place-items-center rounded-lg border border-border bg-elevated/80 text-muted transition-colors hover:border-primary/40 hover:text-foreground [&::-webkit-details-marker]:hidden"
      >
        <Menu className="size-4 group-open:hidden" aria-hidden />
        <X className="hidden size-4 group-open:block" aria-hidden />
      </summary>
      <div className="absolute right-0 top-11 z-50 w-64 rounded-2xl border border-border/90 bg-surface p-2 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95)]">
        <p className="px-2.5 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
          Explore
        </p>
        {links.map((link) => {
          const Icon = link.icon;
          const content = (
            <>
              <Icon className="size-4 text-primary" aria-hidden />
              {link.label}
            </>
          );
          return link.external ? (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer noopener"
              onClick={close}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted hover:bg-elevated hover:text-foreground"
            >
              {content}
            </a>
          ) : (
            <Link
              key={link.href}
              href={link.href}
              onClick={close}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted hover:bg-elevated hover:text-foreground"
            >
              {content}
            </Link>
          );
        })}
      </div>
    </details>
  );
}
