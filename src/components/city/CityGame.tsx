"use client";

import {
  Camera,
  Loader2,
  LocateFixed,
  Maximize2,
  Minus,
  Plus,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { CityGameController, SelectedTile } from "@/game/types/game.types";
import { WEEKDAY_NAMES, formatDateLong } from "@/lib/dates";
import { createCityShareCard, downloadBlob } from "@/lib/share/city-card";
import { cn, formatNumber } from "@/lib/utils";
import type { ContributionCalendar } from "@/types/contributions";

export interface CityGameStats {
  level: number;
  totalXP: number;
  totalContributions: number;
  currentStreak: number;
  activeDays: number;
}

export interface CityGameProps {
  calendar: ContributionCalendar;
  username: string;
  cityName: string;
  readOnly?: boolean;
  stats: CityGameStats;
  className?: string;
  heightClassName?: string;
}

type Status = "loading" | "ready" | "error";

/**
 * Keeps the calendar object stable as long as the underlying city is the same.
 * Server refreshes (renaming, privacy toggles) hand us a new object with an
 * identical signature; without this the Phaser game would be torn down and
 * rebuilt, resetting the camera and selection.
 */
function calendarSignature(calendar: ContributionCalendar): string {
  let hash = 2166136261;
  for (const week of calendar.weeks) {
    for (const day of week.days) {
      hash ^= day.contributionCount;
      hash = Math.imul(hash, 16777619);
      hash ^= day.isFuture ? 1 : 0;
      hash = Math.imul(hash, 16777619);
    }
  }
  return `${calendar.startDate}:${calendar.endDate}:${calendar.weeks.length}:${hash >>> 0}`;
}

function useStableCalendar(calendar: ContributionCalendar): ContributionCalendar {
  const signature = calendarSignature(calendar);
  const [stable, setStable] = useState(calendar);
  const signatureRef = useRef(signature);

  if (signatureRef.current !== signature) {
    signatureRef.current = signature;
    setStable(calendar);
  }

  return stable;
}

export function CityGame({
  calendar,
  username,
  cityName,
  readOnly = false,
  stats,
  className,
  heightClassName = "h-[min(66vh,44rem)]",
}: CityGameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<CityGameController | null>(null);
  const stableCalendar = useStableCalendar(calendar);
  const [status, setStatus] = useState<Status>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selected, setSelected] = useState<SelectedTile | null>(null);
  const [exporting, setExporting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;

    let cancelled = false;
    let controller: CityGameController | null = null;

    setStatus("loading");
    setErrorMessage(null);

    import("@/game/createCityGame")
      .then(({ createCityGame }) => {
        if (cancelled) return;
        controller = createCityGame({
          parent,
          calendar: stableCalendar,
          username,
          readOnly,
          onReady: () => {
            if (!cancelled) setStatus("ready");
          },
          onTileSelected: (tile) => {
            if (!cancelled) setSelected(tile);
          },
          onError: (message) => {
            if (cancelled) return;
            setStatus("error");
            setErrorMessage(message);
          },
        });
        controllerRef.current = controller;
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Could not start the Commitopia city", error);
        setStatus("error");
        setErrorMessage(
          "The game engine could not start in this browser. Try refreshing, or enable hardware acceleration.",
        );
      });

    return () => {
      cancelled = true;
      controller?.destroy();
      controllerRef.current = null;
    };
  }, [stableCalendar, username, readOnly]);

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(document.fullscreenElement === frameRef.current);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const handleDownload = useCallback(async () => {
    const controller = controllerRef.current;
    if (!controller) return;
    setExporting(true);
    try {
      const image = await controller.capture();
      const blob = await createCityShareCard({
        image,
        username,
        cityName,
        level: stats.level,
        totalXP: stats.totalXP,
        totalContributions: stats.totalContributions,
        currentStreak: stats.currentStreak,
        activeDays: stats.activeDays,
      });
      downloadBlob(blob, `commitopia-${username.toLowerCase()}.png`);
      toast.success("City snapshot saved to your downloads.");
    } catch (error) {
      console.error("City snapshot failed", error);
      toast.error("The city snapshot could not be created in this browser.");
    } finally {
      setExporting(false);
    }
  }, [cityName, stats, username]);

  const handleFullscreen = useCallback(() => {
    const frame = frameRef.current;
    if (!frame) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      frame.requestFullscreen?.().catch(() => {
        toast.error("Fullscreen is not available in this browser.");
      });
    }
  }, []);

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLDivElement>) => {
    const controller = controllerRef.current;
    if (!controller) return;

    switch (event.key) {
      case "ArrowLeft":
        controller.moveSelection(-1, 0);
        break;
      case "ArrowRight":
        controller.moveSelection(1, 0);
        break;
      case "ArrowUp":
        controller.moveSelection(0, -1);
        break;
      case "ArrowDown":
        controller.moveSelection(0, 1);
        break;
      case "+":
      case "=":
        controller.zoomBy(1.25);
        break;
      case "-":
      case "_":
        controller.zoomBy(0.8);
        break;
      case "0":
      case "r":
      case "R":
        controller.resetView();
        break;
      case "Home":
        controller.moveSelection(-1000, -1000);
        break;
      case "End":
        controller.moveSelection(1000, 1000);
        break;
      default:
        return;
    }

    event.preventDefault();
  }, []);

  return (
    <div
      ref={frameRef}
      className={cn(
        "relative isolate overflow-hidden rounded-[1.5rem] border border-border/80 bg-[linear-gradient(180deg,rgba(34,49,40,0.85),rgba(16,23,19,0.95))] p-1.5 shadow-[0_40px_100px_-55px_rgba(0,0,0,0.95)]",
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-[1.1rem] border border-border/60 bg-background">
        <div
          ref={containerRef}
          role="application"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerDown={(event) => event.currentTarget.focus({ preventScroll: true })}
          aria-describedby="city-controls-hint"
          aria-label={`Interactive pixel art city for ${username}. Drag to pan, scroll to zoom, and select a day to inspect it.`}
          className={cn(
            "min-h-[24rem] w-full touch-none outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background [&>canvas]:!h-full [&>canvas]:!w-full",
            heightClassName,
          )}
        />
        <p id="city-controls-hint" className="sr-only">
          Use the arrow keys to move between days, plus and minus to zoom, Home and End to
          jump to the first or latest day, and 0 to reset the view.
        </p>

        {status === "loading" ? (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-background/80 backdrop-blur-[2px]">
            <span className="grid size-12 place-items-center rounded-2xl border border-primary/25 bg-primary/10">
              <Loader2 className="size-6 animate-spin text-primary motion-reduce:animate-none" aria-hidden />
            </span>
            <p className="font-pixel text-sm text-secondary">Building {cityName}…</p>
            <p className="text-xs text-muted">Laying streets and raising buildings</p>
          </div>
        ) : null}

        {status === "error" ? (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-background/92 px-6 text-center">
            <TriangleAlert className="size-8 text-gold" aria-hidden />
            <p className="max-w-md text-sm leading-relaxed text-foreground">
              {errorMessage ?? "The city could not be rendered."}
            </p>
            <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
              Try again
            </Button>
          </div>
        ) : null}

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-4">
          <div className="pointer-events-auto rounded-xl border border-border/80 bg-background/85 px-3 py-2 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.9)] backdrop-blur-md sm:px-4">
            <div className="flex items-center gap-2">
              <Sparkles className="size-3.5 text-gold" aria-hidden />
              <span className="font-pixel text-[11px] tracking-wide text-foreground sm:text-xs">
                {cityName}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-[10px] text-muted">@{username}</span>
              <span className="size-1 rounded-full bg-border" aria-hidden />
              <span className="text-[10px] text-primary">Level {stats.level}</span>
            </div>
          </div>

          <div className="pointer-events-auto flex flex-col gap-1.5">
            <div className="flex flex-col overflow-hidden rounded-xl border border-border/80 bg-background/88 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.9)] backdrop-blur-md">
              <IconButton label="Zoom in" onClick={() => controllerRef.current?.zoomBy(1.25)}>
                <Plus className="size-4" aria-hidden />
              </IconButton>
              <IconButton label="Zoom out" onClick={() => controllerRef.current?.zoomBy(0.8)}>
                <Minus className="size-4" aria-hidden />
              </IconButton>
              <IconButton label="Reset view" onClick={() => controllerRef.current?.resetView()}>
                <LocateFixed className="size-4" aria-hidden />
              </IconButton>
              <IconButton
                label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                onClick={handleFullscreen}
              >
                <Maximize2 className="size-4" aria-hidden />
              </IconButton>
              <IconButton
                label="Download city snapshot"
                onClick={() => void handleDownload()}
                disabled={status !== "ready" || exporting}
              >
                {exporting ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <Camera className="size-4" aria-hidden />
                )}
              </IconButton>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col gap-2 p-3 sm:flex-row sm:items-end sm:justify-between sm:p-4">
          <div
            aria-live="polite"
            aria-atomic="true"
            className="pointer-events-auto max-w-sm rounded-xl border border-border/80 bg-background/88 px-3.5 py-3 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.9)] backdrop-blur-md"
          >
            {selected ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-foreground">
                    {formatDateLong(selected.date)}
                  </p>
                  {selected.isLandmark ? (
                    <Badge variant="gold">Landmark</Badge>
                  ) : selected.isFuture ? (
                    <Badge variant="muted">Future</Badge>
                  ) : null}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                  <span className="text-muted">
                    Building
                    <span className="mt-0.5 block text-xs text-secondary">
                      {selected.buildingLabel}
                    </span>
                  </span>
                  <span className="text-muted">
                    Contributions
                    <span className="mt-0.5 block text-xs text-foreground">
                      {selected.contributionCount}
                    </span>
                  </span>
                  <span className="text-muted">
                    XP earned
                    <span className="mt-0.5 block text-xs text-gold">
                      +{formatNumber(selected.xp)}
                    </span>
                  </span>
                  <span className="text-muted">
                    Weekday
                    <span className="mt-0.5 block text-xs text-foreground">
                      {WEEKDAY_NAMES[selected.weekday]}
                    </span>
                  </span>
                </div>
              </>
            ) : (
              <p className="text-xs text-muted">
                Select any plot to inspect its contribution day.
              </p>
            )}
          </div>

          <div className="pointer-events-none hidden rounded-lg border border-border/60 bg-background/75 px-2.5 py-1.5 text-[9px] uppercase tracking-[0.14em] text-muted backdrop-blur-sm sm:block">
            Drag to pan · Scroll to zoom · Arrow keys explore
          </div>
        </div>

        {readOnly ? (
          <div className="pointer-events-none absolute bottom-3 right-3 z-10 hidden sm:block">
            <Badge variant="muted">Visiting · read only</Badge>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex size-8 items-center justify-center border-b border-border/60 text-muted transition-colors last:border-b-0 hover:bg-primary/12 hover:text-primary disabled:pointer-events-none disabled:opacity-40 sm:size-9"
    >
      {children}
    </button>
  );
}
