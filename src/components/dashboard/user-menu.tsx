"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ChevronDown, LayoutDashboard, LogOut, Map, Settings2, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export interface UserMenuProps {
  name: string;
  email: string;
  image: string | null;
  username: string | null;
  isPublic: boolean;
}

const itemClass =
  "flex cursor-pointer select-none items-center gap-2 rounded-md px-2.5 py-2 text-sm text-muted outline-none data-[highlighted]:bg-elevated data-[highlighted]:text-foreground";

export function UserMenu({ name, email, image, username, isPublic }: UserMenuProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
      setSigningOut(false);
    }
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg border border-border bg-surface/80 py-1 pl-1 pr-2.5 text-left transition-colors hover:border-primary/40"
          aria-label="Open account menu"
        >
          {image ? (
            <Image
              src={image}
              alt=""
              width={30}
              height={30}
              className="size-8 rounded-md border border-border object-cover"
            />
          ) : (
            <span className="grid size-8 place-items-center rounded-md border border-border bg-elevated text-xs font-semibold text-primary">
              {name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="hidden max-w-32 flex-col leading-tight sm:flex">
            <span className="truncate text-xs font-semibold text-foreground">{name}</span>
            <span className="truncate text-[10px] text-muted">
              {username ? `@${username}` : "GitHub player"}
            </span>
          </span>
          <ChevronDown className="size-3.5 text-muted" aria-hidden />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-60 min-w-60 rounded-lg border border-border bg-surface p-1.5 shadow-2xl"
        >
          <div className="border-b border-border/70 px-2.5 pb-2 pt-1.5">
            <p className="truncate text-sm font-semibold text-foreground">{name}</p>
            <p className="truncate text-[11px] text-muted">{email}</p>
          </div>

          <div className="py-1">
            <DropdownMenu.Item asChild>
              <Link href="/dashboard" className={itemClass}>
                <LayoutDashboard className="size-4" aria-hidden />
                Dashboard
              </Link>
            </DropdownMenu.Item>
            <DropdownMenu.Item asChild>
              <Link href="/dashboard/city" className={itemClass}>
                <Map className="size-4" aria-hidden />
                My city
              </Link>
            </DropdownMenu.Item>
            {username ? (
              <DropdownMenu.Item asChild>
                <Link
                  href={`/city/${encodeURIComponent(username)}`}
                  className={cn(itemClass, !isPublic && "opacity-50")}
                  aria-disabled={!isPublic}
                  onClick={(event) => {
                    if (!isPublic) {
                      event.preventDefault();
                      toast.info("Make your city public to view the shareable profile.");
                    }
                  }}
                >
                  <UserRound className="size-4" aria-hidden />
                  Public profile {isPublic ? "" : "(private)"}
                </Link>
              </DropdownMenu.Item>
            ) : null}
            <DropdownMenu.Item asChild>
              <Link href="/dashboard#city-settings" className={itemClass}>
                <Settings2 className="size-4" aria-hidden />
                City settings
              </Link>
            </DropdownMenu.Item>
          </div>

          <DropdownMenu.Separator className="my-1 h-px bg-border/70" />
          <DropdownMenu.Item
            className={cn(itemClass, "text-danger data-[highlighted]:text-danger")}
            disabled={signingOut}
            onSelect={(event) => {
              event.preventDefault();
              void signOut();
            }}
          >
            <LogOut className="size-4" aria-hidden />
            {signingOut ? "Signing out…" : "Sign out"}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
