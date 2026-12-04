import {
  Building2,
  Camera,
  Flame,
  Globe2,
  Layers,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Layers,
    title: "Deterministic city generation",
    description:
      "The same contribution data always produces the same skyline. Refresh all you like — your city never reshuffles.",
    accent: "green" as const,
  },
  {
    icon: Building2,
    title: "Seven building tiers",
    description:
      "Empty plots become parks, single commits become cottages, and 11+ contribution days become glowing skyscrapers.",
    accent: "gold" as const,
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
  },
];

export function FeatureGrid() {
  return (
    <section
      id="features"
      className="border-y border-border/60 bg-surface/30 py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-pixel text-[10px] uppercase tracking-[0.2em] text-gold">
              Inside the game
            </p>
            <h2 className="mt-3 font-pixel text-2xl leading-tight sm:text-3xl">
              More than a contribution graph
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Commitopia is a small game with a real progression loop, built around the
              data you already generate.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2 text-xs text-muted">
            <ShieldCheck className="size-4 text-primary" aria-hidden />
            Read-only GitHub access
          </div>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="group bg-background/45 transition-colors hover:border-primary/35 hover:bg-surface/80"
            >
              <CardContent className="p-5">
                <span
                  className={
                    feature.accent === "gold"
                      ? "grid size-10 place-items-center rounded-lg border border-gold/25 bg-gold/10 text-gold"
                      : "grid size-10 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary"
                  }
                >
                  <feature.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
