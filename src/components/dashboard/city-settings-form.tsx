"use client";

import { Eye, EyeOff, Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface CitySettingsFormProps {
  initialName: string;
  initialPublic: boolean;
  username: string;
  publicUrl: string;
}

export function CitySettingsForm({
  initialName,
  initialPublic,
  username,
  publicUrl,
}: CitySettingsFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [isPublic, setIsPublic] = useState(initialPublic);
  const [saving, setSaving] = useState(false);

  const dirty = name.trim() !== initialName || isPublic !== initialPublic;

  async function save() {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      toast.error("Give your city a name with at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/city", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, isPublic }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Your city settings could not be saved.");
      }

      toast.success("City settings saved.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save city settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label
          htmlFor="city-name"
          className="mb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-muted"
        >
          City name
          <span className="font-normal normal-case tracking-normal text-muted/60">
            {name.length}/40
          </span>
        </label>
        <Input
          id="city-name"
          value={name}
          maxLength={40}
          onChange={(event) => setName(event.target.value)}
          placeholder="My City"
        />
        <p className="mt-1.5 text-[11px] text-muted/70">
          Shown on your dashboard and public profile.
        </p>
      </div>

      <div
        className={cn(
          "rounded-xl border p-3.5 transition-colors",
          isPublic ? "border-primary/25 bg-primary/[0.05]" : "border-border/80 bg-background/40",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex gap-2.5">
            <span
              className={cn(
                "mt-0.5 grid size-7 shrink-0 place-items-center rounded-md border",
                isPublic
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-border/80 bg-elevated text-muted",
              )}
            >
              {isPublic ? (
                <Eye className="size-3.5" aria-hidden />
              ) : (
                <EyeOff className="size-3.5" aria-hidden />
              )}
            </span>
            <div>
              <p className="text-[13px] font-medium text-foreground">
                {isPublic ? "Public city" : "Private city"}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                {isPublic
                  ? `Anyone with the link can explore a read-only version at /city/${username}.`
                  : "Only you can open your city. The public route returns not found."}
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isPublic}
            aria-label={isPublic ? "Make city private" : "Make city public"}
            onClick={() => setIsPublic((value) => !value)}
            className={cn(
              "relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors",
              isPublic ? "border-primary/50 bg-primary/80" : "border-border bg-elevated",
            )}
          >
            <span
              className={cn(
                "absolute left-0.5 top-0.5 size-4.5 rounded-full bg-foreground shadow transition-transform",
                isPublic ? "translate-x-5" : "translate-x-0",
              )}
              aria-hidden
            />
          </button>
        </div>

        {isPublic ? (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-border/70 bg-background/50 px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="text-[9px] uppercase tracking-[0.14em] text-muted">Public URL</p>
              <p className="mt-0.5 truncate font-mono text-[11px] text-secondary">{publicUrl}</p>
            </div>
            <CopyButton value={publicUrl} label="Copy" size="sm" variant="ghost" />
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <Button
          onClick={() => void save()}
          disabled={!dirty || saving}
          size="sm"
          className="flex-1"
        >
          {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          {saving ? "Saving…" : "Save changes"}
        </Button>
        {dirty ? (
          <span className="shrink-0 text-[10px] uppercase tracking-[0.12em] text-gold">
            Unsaved
          </span>
        ) : null}
      </div>
    </div>
  );
}
