import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Commitopia — Your code builds your world",
    short_name: "Commitopia",
    description:
      "Turn your GitHub contribution history into an explorable pixel art city.",
    start_url: "/",
    display: "standalone",
    background_color: "#101713",
    theme_color: "#101713",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
