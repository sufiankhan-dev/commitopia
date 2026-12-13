import type { MetadataRoute } from "next";
import { getPublicCityUsernames } from "@/lib/city/service";
import { isDatabaseConfigured } from "@/lib/db";
import { readServerEnv } from "@/lib/server-env";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { appUrl } = readServerEnv();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${appUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${appUrl}/login`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  if (!isDatabaseConfigured()) return staticRoutes;

  try {
    const cities = await getPublicCityUsernames();
    return [
      ...staticRoutes,
      ...cities.map((city) => ({
        url: `${appUrl}/city/${encodeURIComponent(city.username)}`,
        lastModified: city.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  } catch {
    // A database hiccup should not break the sitemap entirely.
    return staticRoutes;
  }
}
