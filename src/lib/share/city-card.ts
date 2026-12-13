export interface ShareCardData {
  image: HTMLImageElement;
  username: string;
  cityName: string;
  level: number;
  totalXP: number;
  totalContributions: number;
  currentStreak: number;
  activeDays: number;
}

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

/**
 * `next/font/local` registers generated family names (for example `spaceGrotesk`,
 * not `Space Grotesk`). Reading the CSS variables keeps the canvas in sync with
 * whatever the app actually loaded instead of silently falling back.
 */
function readFontVariable(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function resolveFonts(): { pixel: string; sans: string } {
  return {
    pixel: readFontVariable("--font-silkscreen", "ui-monospace, monospace"),
    sans: readFontVariable("--font-space-grotesk", "ui-sans-serif, system-ui, sans-serif"),
  };
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function drawPixelMark(context: CanvasRenderingContext2D, x: number, y: number): void {
  const cell = 7;
  const blocks: Array<[number, number, string]> = [
    [0, 3, COLORS.primary],
    [1, 3, COLORS.primary],
    [2, 3, COLORS.primary],
    [0, 2, COLORS.secondary],
    [1, 2, COLORS.secondary],
    [0, 1, COLORS.gold],
    [1, 0, COLORS.gold],
  ];
  for (const [column, row, color] of blocks) {
    context.fillStyle = color;
    context.fillRect(x + column * cell, y + row * cell, cell, cell);
  }
}

function formatNumber(value: number): string {
  return value.toLocaleString("en-US");
}

interface ContentBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * The Phaser snapshot includes the full canvas, most of which is empty
 * background. Measure the drawn city so the share card can crop to it instead
 * of shrinking it inside a mostly-empty frame.
 */
function findContentBounds(image: HTMLImageElement): ContentBounds {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return { x: 0, y: 0, width, height };

  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const red = data[index] ?? 0;
      const green = data[index + 1] ?? 0;
      const blue = data[index + 2] ?? 0;
      const alpha = data[index + 3] ?? 0;
      if (alpha < 8) continue;
      const isBackground =
        Math.abs(red - 16) <= 6 && Math.abs(green - 23) <= 6 && Math.abs(blue - 19) <= 6;
      if (isBackground) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < 0 || maxY < 0) return { x: 0, y: 0, width, height };

  const padding = 10;
  minX = Math.max(0, minX - padding);
  minY = Math.max(0, minY - padding);
  maxX = Math.min(width - 1, maxX + padding);
  maxY = Math.min(height - 1, maxY + padding);

  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

/**
 * Composes the downloadable share card: the live city snapshot plus identity,
 * level and contribution stats. All drawing is local; no data leaves the
 * browser and no tokens or private repositories are represented.
 */
export async function createCityShareCard(data: ShareCardData): Promise<Blob> {
  await document.fonts.ready;
  const fonts = resolveFonts();

  const width = 1600;
  const height = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");

  context.fillStyle = COLORS.background;
  context.fillRect(0, 0, width, height);

  // Faint pixel grid gives the card texture without a heavy gradient.
  context.fillStyle = "rgba(119, 214, 139, 0.035)";
  for (let x = 0; x < width; x += 40) {
    for (let y = 0; y < height; y += 40) {
      if ((x / 40 + y / 40) % 2 === 0) context.fillRect(x, y, 2, 2);
    }
  }

  drawPixelMark(context, 80, 58);
  context.fillStyle = COLORS.text;
  context.font = `700 30px ${fonts.pixel}`;
  context.textBaseline = "alphabetic";
  context.fillText("COMMITOPIA", 132, 92);

  context.fillStyle = COLORS.muted;
  context.font = `400 20px ${fonts.sans}`;
  context.fillText("YOUR CODE BUILDS YOUR WORLD", 132, 120);

  context.fillStyle = COLORS.gold;
  context.font = `700 22px ${fonts.sans}`;
  context.textAlign = "right";
  context.fillText(`LEVEL ${data.level}`, width - 80, 82);
  context.fillStyle = COLORS.primary;
  context.font = `600 20px ${fonts.sans}`;
  context.fillText(`${formatNumber(data.totalXP)} XP`, width - 80, 112);
  context.textAlign = "left";

  context.fillStyle = COLORS.text;
  context.font = `700 54px ${fonts.pixel}`;
  context.fillText(`${data.username}'s city`, 80, 210);

  context.fillStyle = COLORS.muted;
  context.font = `400 24px ${fonts.sans}`;
  context.fillText(data.cityName, 82, 246);

  const frameX = 80;
  const frameY = 280;
  const frameWidth = width - 160;
  const frameHeight = 540;

  context.save();
  roundedRect(context, frameX, frameY, frameWidth, frameHeight, 28);
  // The Phaser snapshot uses the game background, so match it here to keep the
  // cropped city edges seamless inside the frame.
  context.fillStyle = COLORS.background;
  context.fill();
  context.strokeStyle = COLORS.border;
  context.lineWidth = 3;
  context.stroke();
  context.clip();

  const image = data.image;
  const bounds = findContentBounds(image);
  const scale = Math.min(
    (frameWidth - 32) / Math.max(1, bounds.width),
    (frameHeight - 32) / Math.max(1, bounds.height),
  );
  const drawWidth = bounds.width * scale;
  const drawHeight = bounds.height * scale;
  context.imageSmoothingEnabled = false;
  context.drawImage(
    image,
    bounds.x,
    bounds.y,
    bounds.width,
    bounds.height,
    frameX + (frameWidth - drawWidth) / 2,
    frameY + (frameHeight - drawHeight) / 2,
    drawWidth,
    drawHeight,
  );
  context.restore();

  const stats: Array<[string, string]> = [
    ["CONTRIBUTIONS", formatNumber(data.totalContributions)],
    ["ACTIVE DAYS", formatNumber(data.activeDays)],
    ["CURRENT STREAK", `${data.currentStreak} days`],
  ];
  const statWidth = (width - 160) / stats.length;

  stats.forEach(([label, value], index) => {
    const x = 80 + statWidth * index;
    context.fillStyle = COLORS.secondary;
    context.font = `700 34px ${fonts.pixel}`;
    context.fillText(value, x, 890);
    context.fillStyle = COLORS.muted;
    context.font = `600 18px ${fonts.sans}`;
    context.fillText(label, x, 922);
  });

  context.strokeStyle = COLORS.border;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(80, 944);
  context.lineTo(width - 80, 944);
  context.stroke();

  context.fillStyle = COLORS.text;
  context.font = `400 22px ${fonts.sans}`;
  context.fillText("Your code builds your world.", 80, 978);
  context.fillStyle = COLORS.primary;
  context.font = `700 20px ${fonts.pixel}`;
  context.textAlign = "right";
  context.fillText("COMMITOPIA", width - 80, 976);
  context.textAlign = "left";

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("The city image could not be composed."));
    }, "image/png");
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2_000);
}
