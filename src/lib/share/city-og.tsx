import { ImageResponse } from "next/og";
import { getPublicCityCached } from "@/lib/city/service";
import { readServerEnv } from "@/lib/server-env";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";
export const OG_ALT = "A Commitopia pixel art city profile";

const COLORS = {
  background: "#101713",
  surface: "#19231D",
  elevated: "#223128",
  border: "#34443A",
  primary: "#77D68B",
  secondary: "#B3E8A8",
  gold: "#F2C66D",
  text: "#F1F5EE",
  muted: "#A0ADA2",
} as const;

const BUILDING_COLORS = [
  COLORS.primary,
  COLORS.secondary,
  COLORS.elevated,
  COLORS.gold,
] as const;

const PIXEL_MARK = [
  [0, 1, 1, 1, 0],
  [1, 1, 1, 1, 1],
  [1, 1, 0, 1, 1],
  [1, 1, 1, 1, 1],
  [0, 1, 1, 1, 0],
] as const;

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

interface Building {
  width: number;
  height: number;
  color: string;
}

/** A deterministic skyline so each city's card is recognisably its own. */
function skyline(seed: string): Building[] {
  let state = hashString(seed) || 1;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };

  return Array.from({ length: 9 }, () => ({
    width: 28 + Math.round(next() * 30),
    height: 80 + Math.round(next() * 200),
    color: BUILDING_COLORS[Math.floor(next() * BUILDING_COLORS.length)] ?? COLORS.primary,
  }));
}

function formatNumber(value: number): string {
  return value.toLocaleString("en-US");
}

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function Stat({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        padding: "12px 18px",
        borderRadius: 12,
        border: `1px solid ${COLORS.border}`,
        background: "rgba(34, 49, 40, 0.65)",
      }}
    >
      <span style={{ fontSize: 14, letterSpacing: 2, color: COLORS.muted }}>{label}</span>
      <span style={{ fontSize: 30, fontWeight: 700, color: accent }}>{value}</span>
    </div>
  );
}

export async function renderCityOg(usernameInput: string): Promise<ImageResponse> {
  let username = usernameInput;
  let cityName = `${usernameInput}'s city`;
  let level = 1;
  let totalXP = 0;
  let contributions = 0;
  let activeDays = 0;

  try {
    const result = await getPublicCityCached(usernameInput);
    if (result.status === "ok") {
      username = result.data.username;
      cityName = result.data.cityName;
      level = result.data.level;
      totalXP = result.data.totalXP;
      contributions = result.data.totalContributions;
      activeDays = result.data.stats.activeDays;
    }
  } catch {
    // A missing database or invalid city still gets branded, useful cards.
  }

  const buildings = skyline(username);

  let host = "commitopia";
  try {
    host = new URL(readServerEnv().appUrl).host;
  } catch {
    // Fall back to the bare brand if the configured URL is malformed.
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 72px",
          background: `linear-gradient(135deg, ${COLORS.background} 0%, ${COLORS.surface} 58%, ${COLORS.elevated} 100%)`,
          color: COLORS.text,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {PIXEL_MARK.map((row, rowIndex) => (
                <div key={rowIndex} style={{ display: "flex", gap: 3 }}>
                  {row.map((filled, columnIndex) => (
                    <div
                      key={columnIndex}
                      style={{
                        width: 8,
                        height: 8,
                        background: filled ? COLORS.primary : "transparent",
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
            <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: 6 }}>
              COMMITOPIA
            </span>
          </div>
          <span style={{ fontSize: 18, letterSpacing: 3, color: COLORS.primary }}>
            YOUR CODE BUILDS YOUR WORLD
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 56,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 620 }}>
            <span style={{ fontSize: 22, color: COLORS.muted }}>@{username}</span>
            <span
              style={{
                fontSize: 56,
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: -1,
                marginTop: 10,
              }}
            >
              {truncate(cityName, 32)}
            </span>
            <div style={{ display: "flex", gap: 14, marginTop: 30 }}>
              <Stat label="LEVEL" value={String(level)} accent={COLORS.gold} />
              <Stat label="XP" value={formatNumber(totalXP)} accent={COLORS.primary} />
              <Stat
                label="CONTRIBUTIONS"
                value={formatNumber(contributions)}
                accent={COLORS.secondary}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 9,
              height: 300,
              paddingBottom: 6,
              borderBottom: `3px solid ${COLORS.border}`,
            }}
          >
            {buildings.map((building, index) => (
              <div
                key={index}
                style={{
                  width: building.width,
                  height: building.height,
                  background: building.color,
                  borderRadius: 4,
                  border: `1px solid rgba(16, 23, 19, 0.55)`,
                }}
              />
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 20,
            color: COLORS.muted,
          }}
        >
          <span>
            {formatNumber(activeDays)} active days · {host}
          </span>
          <span style={{ color: COLORS.gold }}>Explore the city →</span>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
