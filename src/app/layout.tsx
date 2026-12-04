import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const silkscreen = localFont({
  src: [
    { path: "./fonts/silkscreen-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/silkscreen-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-silkscreen",
  display: "swap",
  fallback: ["ui-monospace", "monospace"],
});

const spaceGrotesk = localFont({
  src: [{ path: "./fonts/space-grotesk.woff2", weight: "300 700", style: "normal" }],
  variable: "--font-space-grotesk",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Commitopia — Your code builds your world",
    template: "%s · Commitopia",
  },
  description:
    "Connect GitHub and turn a year of contributions into a cozy pixel art city you can explore, grow and share.",
  keywords: [
    "GitHub",
    "pixel art",
    "city builder",
    "developer portfolio",
    "contributions",
    "Phaser",
  ],
  openGraph: {
    title: "Commitopia — Your code builds your world",
    description:
      "Turn your GitHub contribution history into an explorable pixel art city with XP, levels and achievements.",
    type: "website",
    url: "/",
    siteName: "Commitopia",
    images: [
      {
        url: "/assets/previews/hero-city.png",
        width: 1500,
        height: 1000,
        alt: "A pixel art city generated from GitHub contributions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Commitopia — Your code builds your world",
    description:
      "Turn your GitHub contribution history into an explorable pixel art city.",
    images: ["/assets/previews/hero-city.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#101713",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${silkscreen.variable} ${spaceGrotesk.variable}`}>
      <body className="min-h-screen bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only z-[100] rounded-md bg-primary px-4 py-2 font-semibold text-[#0b1a10] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
