import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { SiteFooter } from "@/components/site/site-footer";
import { isAuthConfigured } from "@/lib/server-env";
import { getOwnedCity } from "@/lib/city/service";
import { getCurrentSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  if (!isAuthConfigured()) {
    redirect("/setup");
  }

  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?next=/dashboard");
  }

  const cityRow = await getOwnedCity(session.user.id).catch((error: unknown) => {
    console.error(
      "Could not read the dashboard header city",
      error instanceof Error ? error.message : error,
    );
    return null;
  });

  const name = session.user.name || "Player";
  const username = cityRow?.username ?? null;

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader
        name={name}
        email={session.user.email}
        image={session.user.image ?? null}
        username={username}
        isPublic={cityRow?.isPublic ?? false}
      />
      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
