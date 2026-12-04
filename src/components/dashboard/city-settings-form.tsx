"use client";

import { Eye, EyeOff, Loader2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
        <label htmlFor="city-name" className="mb-1.5 block text-xs font-medium text-muted">
          City name
        </label>
        <Input
          id="city-name"
          value={name}
          maxLength={40}
          onChange={(event) => setName(event.target.value)}
          placeholder="My City"
        />
        <p className="mt-1 text-[10px] text-muted/70">Shown on your dashboard and public profile.</p>
      </div>

      <div className="flex items-start justify-between gap-3 rounded-lg border border-border/80 bg-background/40 p-3">
        <div className="flex gap-2.5">
          {isPublic ? (
            <Eye className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          ) : (
            <EyeOff className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
          )}
          <div>
            <p className="text-sm font-medium text-foreground">
              {isPublic ? "Public city" : "Private city"}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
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
          aria-label="Make city public"
          onClick={() => setIsPublic((value) => !value)}
          className={cn(
            "relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors",
            isPublic ? "border-primary/50 bg-primary/80" : "border-border bg-elevated",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 size-4.5 rounded-full bg-foreground shadow transition-transform",
              isPublic ? "translate-x-5.5" : "translate-x-0.5",
            )}
            aria-hidden
          />
        </button>
      </div>

      {isPublic ? (
        <div className="rounded-md border border-border/70 bg-background/40 px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-muted">Public URL</p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-secondary">{publicUrl}</p>
        </div>
      ) : null}

      <Button
        onClick={() => void save()}
        disabled={!dirty || saving}
        size="sm"
        className="w-full"
      >
        {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </div>
  );
}
