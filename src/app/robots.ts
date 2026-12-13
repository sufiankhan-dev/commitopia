import type { MetadataRoute } from "next";
import { readServerEnv } from "@/lib/server-env";

export default function robots(): MetadataRoute.Robots {
  const { appUrl } = readServerEnv();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/dashboard", "/login", "/setup"],
      },
    ],
    sitemap: `${appUrl}/sitemap.xml`,
  };
}
