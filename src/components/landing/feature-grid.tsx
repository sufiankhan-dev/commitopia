import {
  Building2,
  Camera,
  Flame,
  Globe2,
  Layers,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { BentoGrid, BentoGridItem } from "@/components/aceternity/bento-grid";
import { SectionHeading } from "@/components/landing/section-heading";
import { Badge } from "@/components/ui/badge";

const SKYLINE = [
  { height: 34, tone: "bg-primary/25" },
  { height: 58, tone: "bg-primary/40" },
  { height: 44, tone: "bg-secondary/30" },
  { height: 82, tone: "bg-primary/55" },
  { height: 62, tone: "bg-gold/40" },
  { height: 96, tone: "bg-primary/70" },
  { height: 50, tone: "bg-secondary/35" },
  { height: 72, tone: "bg-primary/45" },
  { height: 38, tone: "bg-gold/30" },
  { height: 88, tone: "bg-primary/60" },
];

const TIERS = [
  { label: "0", name: "Park", tone: "bg-border/60" },
  { label: "1", name: "House", tone: "bg-primary/30" },
  { label: "2–3", name: "Residential", tone: "bg-primary/45" },
  { label: "4–6", name: "Workshop", tone: "bg-secondary/45" },
  { label: "7–10", name: "Office", tone: "bg-primary/65" },
  { label: "11+", name: "Tower", tone: "bg-gold/70" },
];

const features = [
  {
    icon: Layers,
    title: "Deterministic city generation",
    description:
      "The same contribution data always produces the same skyline. Refresh all you like — your city never reshuffles.",
    accent: "green" as const,
    className: "lg:col-span-2",
    visual: "skyline" as const,
  },
  {
    icon: Building2,
    title: "Seven building tiers",
    description:
      "Empty plots become parks, single commits become cottages, and 11+ contribution days become glowing skyscrapers.",
    accent: "gold" as const,
    className: "lg:row-span-2",
    visual: "tiers" as const,
  },
  {
    icon: Flame,
    title: "XP, levels & streaks",
    description:
      "Every contribution earns XP. Active days and long streaks add bonuses, with a level curve that keeps growing.",
    accent: "green" as const,
  },
  {
    icon: Trophy,
    title: "Achievements that stick",
    description:
      "Seven milestones reward consistency. Unlocks are persisted, so your progress survives every refresh.",
    accent: "gold" as const,
  },
  {
    icon: Camera,
    title: "Shareable city snapshots",
    description:
      "Export a polished PNG card with your city, level and totals — ready for social, a README or a portfolio.",
    accent: "green" as const,
  },
  {
    icon: Globe2,
    title: "Public city profiles",
    description:
      "Publish a read-only version of your world at /city/username. Keep it private whenever you want.",
    accent: "gold" as const,
    className: "lg:col-span-2",
    visual: "profile" as const,
  },
];

function SkylineVisual() {
  return (
    <div className="relative mt-1 overflow-hidden rounded-xl border border-border/60 bg-[radial-gradient(ellipse_at_50%_100%,rgba(119,214,139,0.14),transparent_70%)] px-4 pb-0 pt-4">
      <div className="flex h-20 items-end gap-1.5" aria-hidden>
        {SKYLINE.map((bar, index) => (
          <div
            key={`${bar.height}-${index}`}
            className={`flex-1 rounded-t-sm ${bar.tone}`}
            style={{ height: `${bar.height}%` }}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-surface/80 to-transparent" />
    </div>
  );
}

function TiersVisual() {
  return (
    <div className="space-y-2">
      {TIERS.map((tier) => (
        <div
          key={tier.label}
          className="flex items-center gap-3 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5"
        >
          <span className={`h-1.5 w-8 rounded-full ${tier.tone}`} aria-hidden />
          <span className="font-pixel text-[10px] text-muted">{tier.label}</span>
          <span className="ml-auto text-[11px] text-muted">{tier.name}</span>
        </div>
      ))}
    </div>
  );
}

function ProfileVisual() {
  return (
    <div className="mt-1 flex items-center gap-3 rounded-xl border border-border/60 bg-background/40 p-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border/70 bg-elevated font-pixel text-xs text-primary">
        SK
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-pixel text-[10px] tracking-[0.08em] text-foreground">
          /city/sufian
        </p>
        <p className="mt-0.5 truncate text-[11px] text-muted">Level 42 · 12,480 XP</p>
      </div>
      <Badge variant="primary">Public</Badge>
    </div>
  );
}

export function FeatureGrid() {
  return (
    <section id="features" className="relative border-y border-border/60 bg-surface/25 py-20 sm:py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 city-grid-bg opacity-20 [mask-image:radial-gradient(ellipse_at_50%_0%,black,transparent_75%)]"
      />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Inside the game"
            accent="gold"
            title={
              <>
                More than a <span className="text-gradient-soft">contribution graph.</span>
              </>
            }
            description="Commitopia is a small game with a real progression loop, built around the data you already generate."
          />
          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-border/80 bg-background/50 px-3 py-2 text-xs text-muted md:self-auto">
            <ShieldCheck className="size-4 text-primary" aria-hidden />
            Read-only GitHub access
          </div>
        </div>

        <BentoGrid className="mt-10 max-w-none">
          {features.map((feature) => (
            <BentoGridItem
              key={feature.title}
              className={feature.className}
              header={
                feature.visual === "skyline" ? (
                  <SkylineVisual />
                ) : feature.visual === "tiers" ? (
                  <TiersVisual />
                ) : feature.visual === "profile" ? (
                  <ProfileVisual />
                ) : undefined
              }
              icon={
                <span
                  className={
                    feature.accent === "gold"
                      ? "grid size-9 place-items-center rounded-lg border border-gold/25 bg-gold/10 text-gold"
                      : "grid size-9 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary"
                  }
                >
                  <feature.icon className="size-4" aria-hidden />
                </span>
              }
              title={feature.title}
              description={feature.description}
            />
          ))}
        </BentoGrid>
      </div>
    </section>
  );
}
