"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareProfileButton({ username }: { username: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = `${window.location.origin}/city/${encodeURIComponent(username.toLowerCase())}`;
    const shareData = {
      title: `${username}'s Commitopia city`,
      text: `Explore ${username}'s pixel art city, built from a year of GitHub contributions.`,
      url,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Profile link copied to your clipboard.");
      window.setTimeout(() => setCopied(false), 2_000);
    } catch {
      toast.error("Could not copy the link. You can copy it from the address bar.");
    }
  }

  return (
    <Button variant="secondary" size="sm" onClick={() => void share()}>
      {copied ? <Check aria-hidden /> : <Share2 aria-hidden />}
      {copied ? "Copied" : "Share"}
    </Button>
  );
}
