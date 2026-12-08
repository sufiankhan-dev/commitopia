#!/usr/bin/env node
/**
 * Commitopia asset generator.
 *
 * Every sprite in public/assets is drawn from scratch with simple pixel art
 * primitives. Running this script is idempotent: assets are deterministic and
 * the generated TextureKey manifest is committed with the project.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = path.join(ROOT, "public", "assets");
const MANIFEST_PATH = path.join(ROOT, "src", "game", "data", "assetManifest.ts");

/* -------------------------------------------------------------------------- */
/*                                  Utilities                                 */
/* -------------------------------------------------------------------------- */

const colorCache = new Map();

function rgb(hex) {
  const cached = colorCache.get(hex);
  if (cached) return cached;
  const value = hex.replace("#", "");
  const parsed = [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
  colorCache.set(hex, parsed);
  return parsed;
}

function shade(hex, factor) {
  const [r, g, b] = rgb(hex);
  return `#${[r, g, b]
    .map((channel) => Math.max(0, Math.min(255, Math.round(channel * factor))))
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")}`;
}

function canvas(width, height) {
  const png = new PNG({ width, height });
  png.data.fill(0);
  return { width, height, png, data: png.data };
}

function setPixel(target, x, y, hex, alpha = 255) {
  const px = Math.round(x);
  const py = Math.round(y);
  if (px < 0 || py < 0 || px >= target.width || py >= target.height) return;
  const index = (py * target.width + px) * 4;
  const [r, g, b] = rgb(hex);
  const sourceAlpha = alpha / 255;

  if (sourceAlpha >= 0.999) {
    target.data[index] = r;
    target.data[index + 1] = g;
    target.data[index + 2] = b;
    target.data[index + 3] = 255;
    return;
  }

  const destinationAlpha = target.data[index + 3] / 255;
  const outputAlpha = sourceAlpha + destinationAlpha * (1 - sourceAlpha);
  if (outputAlpha === 0) return;
  target.data[index] = Math.round(
    (r * sourceAlpha + target.data[index] * destinationAlpha * (1 - sourceAlpha)) / outputAlpha,
  );
  target.data[index + 1] = Math.round(
    (g * sourceAlpha + target.data[index + 1] * destinationAlpha * (1 - sourceAlpha)) / outputAlpha,
  );
  target.data[index + 2] = Math.round(
    (b * sourceAlpha + target.data[index + 2] * destinationAlpha * (1 - sourceAlpha)) / outputAlpha,
  );
  target.data[index + 3] = Math.round(outputAlpha * 255);
}

function fillRect(target, x, y, width, height, hex, alpha = 255) {
  for (let py = y; py < y + height; py += 1) {
    for (let px = x; px < x + width; px += 1) {
      setPixel(target, px, py, hex, alpha);
    }
  }
}

function pointInPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    const intersects =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function fillPolygon(target, points, hex, alpha = 255) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of points) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  for (let y = Math.floor(minY); y <= Math.ceil(maxY); y += 1) {
    for (let x = Math.floor(minX); x <= Math.ceil(maxX); x += 1) {
      if (pointInPolygon(x + 0.5, y + 0.5, points)) {
        setPixel(target, x, y, hex, alpha);
      }
    }
  }
}

function drawLine(target, x0, y0, x1, y1, hex, alpha = 255, thickness = 1) {
  let x = Math.round(x0);
  let y = Math.round(y0);
  const endX = Math.round(x1);
  const endY = Math.round(y1);
  const dx = Math.abs(endX - x);
  const dy = Math.abs(endY - y);
  const sx = x < endX ? 1 : -1;
  const sy = y < endY ? 1 : -1;
  let error = dx - dy;

  for (;;) {
    if (thickness <= 1) {
      setPixel(target, x, y, hex, alpha);
    } else {
      fillRect(target, x, y, thickness, thickness, hex, alpha);
    }
    if (x === endX && y === endY) break;
    const doubled = error * 2;
    if (doubled > -dy) {
      error -= dy;
      x += sx;
    }
    if (doubled < dx) {
      error += dx;
      y += sy;
    }
  }
}

function strokePolygon(target, points, hex, thickness = 1, alpha = 255) {
  for (let index = 0; index < points.length; index += 1) {
    const start = points[index];
    const end = points[(index + 1) % points.length];
    drawLine(target, start[0], start[1], end[0], end[1], hex, alpha, thickness);
  }
}

function diamond(cx, cy, halfWidth, halfHeight) {
  return [
    [cx, cy - halfHeight],
    [cx + halfWidth, cy],
    [cx, cy + halfHeight],
    [cx - halfWidth, cy],
  ];
}

function fillDiamond(target, cx, cy, halfWidth, halfHeight, hex, alpha = 255) {
  fillPolygon(target, diamond(cx, cy, halfWidth, halfHeight), hex, alpha);
}

function strokeDiamond(target, cx, cy, halfWidth, halfHeight, hex, thickness = 1, alpha = 255) {
  strokePolygon(target, diamond(cx, cy, halfWidth, halfHeight), hex, thickness, alpha);
}

function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(input) {
  let value = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    value ^= input.charCodeAt(index);
    value = Math.imul(value, 0x01000193);
  }
  return value >>> 0;
}

/* -------------------------------------------------------------------------- */
/*                                   Palette                                  */
/* -------------------------------------------------------------------------- */

/**
 * The city shares one palette with the app theme. Keeping the sprites on the
 * same greens, golds and deep surfaces as the UI is what makes the game feel
 * like part of Commitopia instead of a canvas pasted into a dashboard.
 */
const BRAND = {
  background: "#101713",
  surface: "#19231d",
  surfaceRaised: "#223128",
  primary: "#77d68b",
  secondary: "#b3e8a8",
  gold: "#f2c66d",
  goldDark: "#c69a46",
  text: "#f1f5ee",
  textMuted: "#a0ada2",
  border: "#34443a",
};

const OUTLINE = "#141e18";
/** Shadows are drawn in a very dark green so they read as ambient shade. */
const SHADOW = "#08110c";

/* Lawns ------------------------------------------------------------------- */
// Cool, calm grass for quiet neighbourhoods.
const GRASS = ["#4e8a57", "#569361", "#487f51"];
const GRASS_LIGHT = "#74b57b";
const GRASS_DARK = "#396745";
const GRASS_EDGE = "#2c5137";

// Warmer, sun-bleached lawns for the busiest blocks. The hue shift (cool green
// -> olive green) is the "activity tint" the city reads at a glance.
const GRASS_BUSY = ["#6a9c52", "#74a659", "#63934c"];
const GRASS_BUSY_LIGHT = "#95c271";
const GRASS_BUSY_DARK = "#4c7339";

const PARK_GRASS = ["#63a868", "#6bb470", "#5c9c63"];
const PARK_LIGHT = "#8fd08f";
const PARK_DARK = "#407b49";

/* Stone ------------------------------------------------------------------- */
const STONE = "#6e6c5c";
const STONE_LIGHT = "#8a8772";
const STONE_DARK = "#4a4a3e";
const STONE_EDGE = "#31322a";
const PLAZA_STONE = "#8d8770";
const WATER = "#5fb6c4";
const WATER_DARK = "#3b8794";

/* Accents ----------------------------------------------------------------- */
const GOLD = BRAND.gold;
const GOLD_DARK = BRAND.goldDark;
const LEAF = ["#3f7d4c", "#4d9459", "#5fa867", "#357040"];
const LEAF_DARK = "#2a5a35";
const TRUNK = "#6b4a32";
const GLASS_LIGHT = "#a9dcd6";

/**
 * Wall palettes are ordered by light: `left` faces away from the sun and is
 * darker, `right` catches the light. Every building uses the same direction so
 * the skyline reads as one scene.
 */
const WALL_PALETTES = [
  {
    // Warm sandstone with a terracotta roof.
    left: "#a08a62",
    right: "#c9b385",
    trim: "#7a6746",
    roof: "#c4694a",
    roofDark: "#95492f",
    accent: BRAND.gold,
  },
  {
    // Deep sage plaster with a teal roof.
    left: "#7e8d6c",
    right: "#a5b28e",
    trim: "#5e6b50",
    roof: "#3e7a6c",
    roofDark: "#2a5b51",
    accent: BRAND.secondary,
  },
  {
    // Slate blue-grey with a steel blue roof.
    left: "#7e8a93",
    right: "#a1aeb6",
    trim: "#5a656b",
    roof: "#4a6c7c",
    roofDark: "#33505e",
    accent: BRAND.gold,
  },
];

const GLASS_PALETTES = [
  { frame: "#273f45", glass: "#7fc6ce", lit: BRAND.gold, wall: "#3c6a73" },
  { frame: "#2e4155", glass: "#8fbee0", lit: "#f3d98f", wall: "#41627b" },
  { frame: "#2a473d", glass: "#96cfb9", lit: "#f6e4ac", wall: "#3e6b5c" },
];

/* -------------------------------------------------------------------------- */
/*                                Ground tiles                                */
/* -------------------------------------------------------------------------- */

/** Signed-inside test for a diamond, used to keep texture inside the tile. */
function insideTile(x, y, halfWidth, halfHeight) {
  return pointInPolygon(x + 0.5, y + 0.5, diamond(32, 16, halfWidth, halfHeight));
}

/**
 * Lawns keep a soft dark rim instead of a stone one, so the ground reads as a
 * continuous meadow rather than a brick wall of tiles. The rim is still enough
 * to keep the calendar grid legible.
 */
function drawLawnTile(target, kind, variant, random) {
  const palette =
    kind === "park"
      ? { base: PARK_GRASS, light: PARK_LIGHT, dark: PARK_DARK }
      : kind === "grass_busy"
        ? { base: GRASS_BUSY, light: GRASS_BUSY_LIGHT, dark: GRASS_BUSY_DARK }
        : { base: GRASS, light: GRASS_LIGHT, dark: GRASS_DARK };
  const base = palette.base[variant % palette.base.length];

  fillDiamond(target, 32, 16, 31, 15, GRASS_EDGE);
  fillDiamond(target, 32, 16, 29, 13, base);

  // A soft sun-warmed crest toward the upper right gives the flat diamond a
  // little volume without pretending to be 3D.
  fillDiamond(target, 33, 15, 22, 8, palette.light, 30);

  // Dither speckles.
  for (let index = 0; index < 36; index += 1) {
    const x = 6 + Math.floor(random() * 52);
    const y = 5 + Math.floor(random() * 22);
    if (!insideTile(x, y, 28, 12)) continue;
    const roll = random();
    if (roll > 0.7) setPixel(target, x, y, palette.light, 130);
    else if (roll > 0.52) setPixel(target, x, y, palette.dark, 120);
  }

  // Grass tufts.
  for (let index = 0; index < 4; index += 1) {
    const x = 12 + Math.floor(random() * 40);
    const y = 9 + Math.floor(random() * 14);
    if (!insideTile(x, y, 26, 10)) continue;
    setPixel(target, x, y, palette.dark);
    setPixel(target, x, y - 1, palette.light);
    if (random() > 0.5) setPixel(target, x + 1, y - 1, palette.light);
  }

  if (kind === "park") {
    const flowerColors = ["#f4d489", "#f9edbe", "#eda9a3", "#cfdfff"];
    for (let index = 0; index < 10; index += 1) {
      const x = 12 + Math.floor(random() * 40);
      const y = 8 + Math.floor(random() * 16);
      if (!insideTile(x, y, 24, 9)) continue;
      setPixel(target, x, y, flowerColors[Math.floor(random() * flowerColors.length)]);
      setPixel(target, x, y + 1, "#3c713f");
    }
  }

  if (kind === "grass_busy") {
    // A few gold flecks make busy blocks twinkle against the cool lawns.
    for (let index = 0; index < 6; index += 1) {
      const x = 12 + Math.floor(random() * 40);
      const y = 9 + Math.floor(random() * 14);
      if (!insideTile(x, y, 25, 10)) continue;
      setPixel(target, x, y, GOLD, 120);
    }
  }
}

/** Paved promenade / landmark plaza with curbs, cobbles and a sun highlight. */
function drawPavedTile(target, kind, random) {
  const isPlaza = kind === "plaza";
  const base = isPlaza ? PLAZA_STONE : STONE;

  fillDiamond(target, 32, 16, 31, 15, STONE_EDGE);
  fillDiamond(target, 32, 16, 30, 14, STONE_DARK);
  fillDiamond(target, 32, 16, 28, 12, base);

  // Cobble speckles and short iso-aligned slabs.
  for (let index = 0; index < 16; index += 1) {
    const x = 12 + Math.floor(random() * 40);
    const y = 9 + Math.floor(random() * 14);
    if (!insideTile(x, y, 26, 10)) continue;
    const tone = random() > 0.5 ? STONE_LIGHT : shade(base, 0.85);
    if (random() > 0.55) {
      drawLine(target, x, y, x + 3, y + (random() > 0.5 ? 1 : -1), tone, 120);
    } else {
      setPixel(target, x, y, tone, 140);
    }
  }

  // Sunlit upper-right rim on the paved surface.
  drawLine(target, 32, 4, 59, 16, shade(base, 1.22), 95);

  if (isPlaza) {
    strokeDiamond(target, 32, 16, 19, 8, GOLD, 1, 76);
    fillDiamond(target, 32, 16, 9, 4, GOLD, 22);
  }
}

/** Fogged, unbuilt plot: still part of the calendar, but not yet a building. */
function drawFutureTile(target, random) {
  fillDiamond(target, 32, 16, 31, 15, "#182a21");
  fillDiamond(target, 32, 16, 29, 13, "#2c4633");
  for (let index = 0; index < 22; index += 1) {
    const x = 8 + Math.floor(random() * 48);
    const y = 6 + Math.floor(random() * 20);
    if (!insideTile(x, y, 27, 11)) continue;
    setPixel(target, x, y, random() > 0.5 ? "#3b5a42" : "#243b2c", 150);
  }
  strokeDiamond(target, 32, 16, 26, 10, "#5e7f66", 1, 80);
}

function drawGround(kind, variant) {
  const target = canvas(64, 32);
  const random = mulberry32(hash(`${kind}:${variant}:v2`));

  if (kind === "path" || kind === "plaza") {
    drawPavedTile(target, kind, random);
  } else if (kind === "future") {
    drawFutureTile(target, random);
  } else {
    drawLawnTile(target, kind, variant, random);
  }

  return target;
}

/* -------------------------------------------------------------------------- */
/*                                 Buildings                                  */
/* -------------------------------------------------------------------------- */

const BUILDING_W = 64;
const BUILDING_H = 128;
const BASE_X = 32;
const BASE_Y = 128;
const HALF_W = 26;
const HALF_H = 13;

function facePoints(roofY, height) {
  const left = [BASE_X - HALF_W, BASE_Y - HALF_H];
  const bottom = [BASE_X, BASE_Y];
  const right = [BASE_X + HALF_W, BASE_Y - HALF_H];
  const top = [BASE_X, BASE_Y - HALF_H * 2];

  const leftWall = [
    [left[0], left[1]],
    [bottom[0], bottom[1]],
    [bottom[0], bottom[1] - height],
    [left[0], left[1] - height],
  ];
  const rightWall = [
    [bottom[0], bottom[1]],
    [right[0], right[1]],
    [right[0], right[1] - height],
    [bottom[0], bottom[1] - height],
  ];
  const roofFace = [
    [top[0], top[1] - height],
    [left[0], left[1] - height],
    [bottom[0], bottom[1] - height],
    [right[0], right[1] - height],
  ];
  return { left, bottom, right, top, leftWall, rightWall, roofFace, roofY };
}

/**
 * Layered soft contact shadow. Several nested diamonds at low alpha compound
 * into a gentle falloff, which is what makes a sprite sit on the ground instead
 * of floating above it.
 */
function drawSoftShadow(target, cx, cy, halfWidth, halfHeight, strength = 1, alphaScale = 1) {
  const layers = [
    { grow: 4, alpha: 18 },
    { grow: 2, alpha: 24 },
    { grow: 0, alpha: 30 },
  ];
  for (const layer of layers) {
    fillDiamond(
      target,
      cx,
      cy,
      halfWidth + layer.grow,
      halfHeight + layer.grow * 0.55,
      SHADOW,
      Math.round(layer.alpha * strength * alphaScale),
    );
  }
}

/** Shadow sits under the footprint and drifts away from the sun (lower left). */
function drawShadow(target, strength = 1) {
  drawSoftShadow(target, BASE_X - 3, BASE_Y - 4, HALF_W - 1, HALF_H - 1, strength);
}

/** Adds a 1px outline around an opaque silhouette (trees, pines, bushes). */
function outlineSilhouette(target, hex, alpha = 255) {
  const { width, height, data } = target;
  const additions = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      // Leave soft shadow pixels (and existing art) untouched.
      if (data[index + 3] > 20) continue;
      const neighbours = [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ];
      let touchesSolid = false;
      for (const [nx, ny] of neighbours) {
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        if (data[(ny * width + nx) * 4 + 3] > 200) {
          touchesSolid = true;
          break;
        }
      }
      if (touchesSolid) additions.push([x, y]);
    }
  }
  for (const [x, y] of additions) setPixel(target, x, y, hex, alpha);
}

/**
 * A stone foundation band along the two visible wall bases. It visually pins the
 * building to its plot and reads as a step up from the street.
 */
function drawFoundation(target, stone = STONE) {
  const left = [BASE_X - HALF_W, BASE_Y - HALF_H];
  const bottom = [BASE_X, BASE_Y];
  const right = [BASE_X + HALF_W, BASE_Y - HALF_H];
  const band = 2.5;

  fillPolygon(
    target,
    [left, bottom, [bottom[0], bottom[1] - band], [left[0], left[1] - band]],
    shade(stone, 0.78),
  );
  fillPolygon(
    target,
    [bottom, right, [right[0], right[1] - band], [bottom[0], bottom[1] - band]],
    stone,
  );
  drawLine(target, left[0], left[1], bottom[0], bottom[1], OUTLINE);
  drawLine(target, bottom[0], bottom[1], right[0], right[1], OUTLINE);
}

function drawBox(target, height, palette) {
  const geometry = facePoints(BASE_Y - HALF_H * 2 - height, height);
  fillPolygon(target, geometry.leftWall, palette.left);
  fillPolygon(target, geometry.rightWall, palette.right);
  fillPolygon(target, geometry.roofFace, palette.roof);

  strokePolygon(target, geometry.leftWall, OUTLINE, 1);
  strokePolygon(target, geometry.rightWall, OUTLINE, 1);
  strokePolygon(target, geometry.roofFace, OUTLINE, 1);

  // Roof inset + parapet highlight.
  const roofInset = [
    [BASE_X, geometry.roofFace[0][1] + 3],
    [BASE_X + HALF_W - 3, geometry.roofFace[1][1] - 1],
    [BASE_X, geometry.roofFace[2][1] - 3],
    [BASE_X - HALF_W + 3, geometry.roofFace[3][1] + 1],
  ];
  fillPolygon(target, roofInset, shade(palette.roof, 1.08));
  strokePolygon(target, roofInset, shade(palette.roof, 0.82), 1);

  // Roof gravel dither: keeps the big roof diamonds from reading as flat
  // plastic without adding visual noise.
  const roofRandom = mulberry32(hash(`roof:${palette.roof}:${height}`));
  const roofLight = shade(palette.roof, 1.07);
  const roofShade = shade(palette.roof, 0.92);
  for (let index = 0; index < 30; index += 1) {
    const x = Math.floor(BASE_X - HALF_W + roofRandom() * HALF_W * 2);
    const y = Math.floor(geometry.roofFace[0][1] + 4 + roofRandom() * 20);
    if (!pointInPolygon(x + 0.5, y + 0.5, roofInset)) continue;
    setPixel(target, x, y, roofRandom() > 0.5 ? roofLight : roofShade, 150);
  }

  // Sun-facing rim just inside the upper-right roof edge.
  drawLine(
    target,
    geometry.roofFace[0][0] - 1,
    geometry.roofFace[0][1] + 1,
    geometry.roofFace[3][0] - 2,
    geometry.roofFace[3][1] + 0.5,
    shade(palette.roof, 1.26),
    210,
  );

  return geometry;
}

/** Draws a parallelogram window on one of the two visible faces. */
function drawFaceWindow(target, side, u, v, du, dv, height, glass, frame, lit = false) {
  const point = (uValue, vValue) => {
    if (side === "left") {
      return [
        BASE_X - HALF_W + HALF_W * uValue,
        BASE_Y - HALF_H + HALF_H * uValue - height * vValue,
      ];
    }
    return [
      BASE_X + HALF_W * uValue,
      BASE_Y - HALF_H * uValue - height * vValue,
    ];
  };

  const outer = [point(u, v), point(u + du, v), point(u + du, v + dv), point(u, v + dv)];
  fillPolygon(target, outer, frame);
  const inset = [
    point(u + 0.012, v + 0.02),
    point(u + du - 0.012, v + 0.02),
    point(u + du - 0.012, v + dv - 0.02),
    point(u + 0.012, v + dv - 0.02),
  ];
  fillPolygon(target, inset, lit ? GOLD : glass);
  if (lit) {
    setPixel(target, Math.round(outer[0][0] + 1), Math.round(outer[0][1] + 1), "#fff3c8");
  }
}

function drawDoor(target, side, u, height, doorColor) {
  drawFaceWindow(target, side, u, 0, 0.19, 0.34, height, shade(doorColor, 0.9), OUTLINE);
}

function drawRoofGarden(target, geometry, random) {
  const topY = geometry.roofFace[0][1];
  for (let index = 0; index < 7; index += 1) {
    const x = BASE_X - 14 + Math.floor(random() * 28);
    const y = topY + 5 + Math.floor(random() * 8);
    setPixel(target, x, y, LEAF[Math.floor(random() * LEAF.length)]);
    if (random() > 0.6) setPixel(target, x, y - 1, GOLD);
  }
}

function drawACUnit(target, geometry, x, y, color = "#8d968d") {
  fillRect(target, x, y, 8, 6, color);
  fillRect(target, x, y, 8, 2, shade(color, 1.15));
  strokePolygon(
    target,
    [
      [x, y],
      [x + 8, y],
      [x + 8, y + 6],
      [x, y + 6],
    ],
    OUTLINE,
    1,
  );
  fillRect(target, x + 1, y + 3, 6, 1, shade(color, 0.8));
}

function drawAntenna(target, geometry, height) {
  const top = geometry.roofFace[0][1];
  drawLine(target, BASE_X, top + 4, BASE_X, top + 4 - height, OUTLINE, 255, 1);
  setPixel(target, BASE_X, top + 4 - height, GOLD);
  setPixel(target, BASE_X - 1, top + 4 - height + 1, GOLD_DARK);
  setPixel(target, BASE_X + 1, top + 4 - height + 1, GOLD_DARK);
}

function drawHouse(variant) {
  const target = canvas(BUILDING_W, BUILDING_H);
  drawShadow(target);
  const random = mulberry32(hash(`house:${variant}`));
  const palette = WALL_PALETTES[variant % WALL_PALETTES.length];
  const height = 18 + Math.floor(random() * 4);
  const geometry = drawBox(target, height, palette);
  drawFoundation(target, STONE_LIGHT);

  // Gable/pyramid roof.
  const roofHeight = 13 + Math.floor(random() * 5);
  const topY = geometry.roofFace[0][1];
  const apex = [BASE_X, topY - roofHeight];
  const leftRoof = [geometry.roofFace[1], geometry.roofFace[2], apex];
  const rightRoof = [geometry.roofFace[2], geometry.roofFace[3], apex];
  fillPolygon(target, leftRoof, palette.roofDark);
  fillPolygon(target, rightRoof, palette.roof);
  strokePolygon(target, leftRoof, OUTLINE, 1);
  strokePolygon(target, rightRoof, OUTLINE, 1);

  // Roof shingle dither.
  for (let index = 0; index < 6; index += 1) {
    const x = BASE_X - 14 + Math.floor(random() * 28);
    const y = topY - 2 + Math.floor(random() * roofHeight);
    setPixel(target, x, y, shade(palette.roof, 1.12));
  }

  // Chimney.
  const chimneyX = BASE_X + 8;
  fillRect(target, chimneyX, topY - 10, 5, 9, "#8f6d59");
  fillRect(target, chimneyX, topY - 12, 5, 3, "#6f5243");
  setPixel(target, chimneyX + 1, topY - 13, "#b9b4a2", 200);

  // Door + windows.
  drawDoor(target, "left", 0.38 + random() * 0.1, height, palette.roofDark);
  drawFaceWindow(target, "right", 0.18, 0.42, 0.24, 0.26, height, GLASS_LIGHT, OUTLINE, false);
  drawFaceWindow(target, "right", 0.54, 0.42, 0.24, 0.26, height, GLASS_LIGHT, OUTLINE, random() > 0.5);
  if (variant === 2) drawRoofGarden(target, geometry, random);
  return target;
}

function drawResidential(variant) {
  const target = canvas(BUILDING_W, BUILDING_H);
  drawShadow(target);
  const random = mulberry32(hash(`residential:${variant}`));
  const palette = WALL_PALETTES[variant % WALL_PALETTES.length];
  const height = 32 + Math.floor(random() * 9);
  const geometry = drawBox(target, height, palette);
  drawFoundation(target, STONE);

  // Rows of windows with balconies.
  const rows = 3 + (variant === 2 ? 1 : 0);
  for (let row = 0; row < rows; row += 1) {
    const v = 0.18 + row * 0.19;
    drawFaceWindow(target, "left", 0.14, v, 0.2, 0.15, height, GLASS_LIGHT, OUTLINE, random() > 0.72);
    drawFaceWindow(target, "left", 0.5, v, 0.2, 0.15, height, GLASS_LIGHT, OUTLINE, random() > 0.72);
    drawFaceWindow(target, "right", 0.14, v, 0.2, 0.15, height, GLASS_LIGHT, OUTLINE, random() > 0.75);
    drawFaceWindow(target, "right", 0.5, v, 0.2, 0.15, height, GLASS_LIGHT, OUTLINE, false);
    if (row % 2 === 0) {
      // Balcony rails.
      const start = [
        BASE_X + HALF_W * 0.12,
        BASE_Y - HALF_H * 0.12 - height * (v - 0.02),
      ];
      const end = [
        BASE_X + HALF_W * 0.88,
        BASE_Y - HALF_H * 0.88 - height * (v - 0.02),
      ];
      drawLine(target, start[0], start[1], end[0], end[1], shade(palette.right, 0.7));
    }
  }

  drawDoor(target, "left", 0.42, height, palette.roofDark);

  if (variant === 0) {
    drawACUnit(target, geometry, BASE_X - 10, geometry.roofFace[0][1] + 6);
  } else if (variant === 1) {
    // Rooftop water tank.
    const x = BASE_X + 4;
    const y = geometry.roofFace[0][1] + 4;
    fillRect(target, x, y, 9, 8, "#7a6a55");
    fillRect(target, x + 1, y - 2, 7, 2, "#98866d");
    fillRect(target, x, y + 2, 9, 1, "#5e5142");
    strokePolygon(
      target,
      [
        [x, y - 2],
        [x + 9, y - 2],
        [x + 9, y + 8],
        [x, y + 8],
      ],
      OUTLINE,
      1,
    );
  } else {
    drawRoofGarden(target, geometry, random);
  }

  return target;
}

function drawShop(variant) {
  const target = canvas(BUILDING_W, BUILDING_H);
  drawShadow(target);
  const random = mulberry32(hash(`shop:${variant}`));
  const palettes = [
    { ...WALL_PALETTES[0], roof: "#b85c3f", roofDark: "#8d412c" },
    { ...WALL_PALETTES[1], roof: "#3f7d72", roofDark: "#2b5f57" },
    { ...WALL_PALETTES[2], roof: "#496b7a", roofDark: "#344f5c" },
  ];
  const palette = palettes[variant % palettes.length];
  const height = 27 + Math.floor(random() * 6);
  const geometry = drawBox(target, height, palette);
  drawFoundation(target, STONE);

  if (variant === 0) {
    // Striped awning on the right face.
    const awningColors = ["#f2c66d", "#c96f4a", "#f7e7b0", "#c96f4a"];
    for (let stripe = 0; stripe < 5; stripe += 1) {
      drawFaceWindow(
        target,
        "right",
        0.06 + stripe * 0.18,
        0.34,
        0.17,
        0.13,
        height,
        awningColors[stripe % awningColors.length],
        OUTLINE,
      );
    }
    drawFaceWindow(target, "right", 0.18, 0.56, 0.26, 0.28, height, GLASS_LIGHT, OUTLINE, true);
    drawDoor(target, "left", 0.36, height, palette.roofDark);
    // Hanging sign.
    fillRect(target, BASE_X - 17, BASE_Y - HALF_H - height + 16, 7, 5, GOLD);
    setPixel(target, BASE_X - 15, BASE_Y - HALF_H - height + 18, OUTLINE);
    setPixel(target, BASE_X - 13, BASE_Y - HALF_H - height + 18, OUTLINE);
  } else if (variant === 1) {
    // Workshop: big garage door + crates.
    drawFaceWindow(target, "left", 0.12, 0, 0.6, 0.5, height, "#7d6347", OUTLINE);
    for (let line = 1; line < 5; line += 1) {
      drawLine(
        target,
        BASE_X - HALF_W + HALF_W * 0.18,
        BASE_Y - HALF_H + HALF_H * 0.18 - height * (line * 0.1),
        BASE_X - HALF_W + HALF_W * 1.15,
        BASE_Y - HALF_H + HALF_H * 1.15 - height * (line * 0.1),
        "#5c4935",
        200,
      );
    }
    drawFaceWindow(target, "right", 0.2, 0.5, 0.18, 0.18, height, "#f2c66d", OUTLINE, true);
    drawFaceWindow(target, "right", 0.55, 0.5, 0.18, 0.18, height, GLASS_LIGHT, OUTLINE, false);
    // Crates by the door.
    fillRect(target, BASE_X - 26, BASE_Y - 12, 6, 6, "#8f6d4c");
    fillRect(target, BASE_X - 22, BASE_Y - 9, 4, 4, "#a9825c");
  } else {
    // Corner cafe with gold trim.
    drawFaceWindow(target, "left", 0.16, 0.2, 0.2, 0.18, height, GLASS_LIGHT, OUTLINE, true);
    drawFaceWindow(target, "right", 0.18, 0.2, 0.2, 0.18, height, GLASS_LIGHT, OUTLINE, false);
    drawDoor(target, "left", 0.5, height, palette.roofDark);
    fillRect(target, BASE_X + 8, geometry.roofFace[0][1] + 4, 9, 2, GOLD);
    drawFaceWindow(target, "right", 0.45, 0.62, 0.26, 0.16, height, "#f7e7b0", OUTLINE, true);
  }

  drawACUnit(target, geometry, BASE_X + 8, geometry.roofFace[0][1] + 5);
  return target;
}

function drawOffice(variant) {
  const target = canvas(BUILDING_W, BUILDING_H);
  drawShadow(target);
  const random = mulberry32(hash(`office:${variant}`));
  const glass = GLASS_PALETTES[variant % GLASS_PALETTES.length];
  const palette = {
    left: shade(glass.wall, 0.82),
    right: glass.wall,
    trim: glass.frame,
    roof: "#5b6d74",
    roofDark: "#3e4d54",
    accent: GOLD,
  };
  const height = 44 + Math.floor(random() * 10);
  const geometry = drawBox(target, height, palette);
  drawFoundation(target, STONE);

  // Glass curtain wall.
  for (let row = 0; row < 6; row += 1) {
    const v = 0.08 + row * 0.145;
    for (let column = 0; column < 4; column += 1) {
      const u = 0.08 + column * 0.22;
      drawFaceWindow(
        target,
        "left",
        u,
        v,
        0.18,
        0.1,
        height,
        glass.glass,
        glass.frame,
        random() > 0.82,
      );
      drawFaceWindow(
        target,
        "right",
        u,
        v,
        0.18,
        0.1,
        height,
        glass.glass,
        glass.frame,
        random() > 0.82,
      );
    }
  }

  // Entrance.
  drawFaceWindow(target, "left", 0.38, 0, 0.24, 0.22, height, "#223d44", OUTLINE);
  drawLine(
    target,
    BASE_X - HALF_W + 1,
    BASE_Y - HALF_H - 1,
    BASE_X - HALF_W + 2,
    BASE_Y - HALF_H - height * 0.2,
    GOLD,
    180,
  );

  if (variant === 1) drawAntenna(target, geometry, 10);
  else if (variant === 2) drawRoofGarden(target, geometry, random);
  else drawACUnit(target, geometry, BASE_X - 4, geometry.roofFace[0][1] + 5, "#74808a");

  return target;
}

function drawSkyscraper(variant) {
  const target = canvas(BUILDING_W, BUILDING_H);
  drawShadow(target);
  const random = mulberry32(hash(`skyscraper:${variant}`));
  const glass = GLASS_PALETTES[variant % GLASS_PALETTES.length];
  const palette = {
    left: shade(glass.wall, 0.8),
    right: glass.wall,
    trim: glass.frame,
    roof: "#4f6269",
    roofDark: "#34464d",
    accent: GOLD,
  };
  const baseHeight = 42 + Math.floor(random() * 8);
  drawBox(target, baseHeight, palette);
  drawFoundation(target, STONE);

  // A narrower upper tower for a classic skyline silhouette.
  const upperHalfW = 18;
  const upperHalfH = 9;
  const upperHeight = 30 + Math.floor(random() * 14);
  const upperBottomY = BASE_Y - baseHeight;
  const upperLeft = [BASE_X - upperHalfW, upperBottomY - upperHalfH];
  const upperBottom = [BASE_X, upperBottomY];
  const upperRight = [BASE_X + upperHalfW, upperBottomY - upperHalfH];
  const upperTop = [BASE_X, upperBottomY - upperHalfH * 2];

  const upperLeftWall = [
    upperLeft,
    upperBottom,
    [upperBottom[0], upperBottom[1] - upperHeight],
    [upperLeft[0], upperLeft[1] - upperHeight],
  ];
  const upperRightWall = [
    upperBottom,
    upperRight,
    [upperRight[0], upperRight[1] - upperHeight],
    [upperBottom[0], upperBottom[1] - upperHeight],
  ];
  const upperRoof = [
    [upperTop[0], upperTop[1] - upperHeight],
    [upperLeft[0], upperLeft[1] - upperHeight],
    [upperBottom[0], upperBottom[1] - upperHeight],
    [upperRight[0], upperRight[1] - upperHeight],
  ];

  fillPolygon(target, upperLeftWall, shade(palette.left, 0.94));
  fillPolygon(target, upperRightWall, shade(palette.right, 1.02));
  fillPolygon(target, upperRoof, palette.roof);
  strokePolygon(target, upperLeftWall, OUTLINE, 1);
  strokePolygon(target, upperRightWall, OUTLINE, 1);
  strokePolygon(target, upperRoof, OUTLINE, 1);

  // Window grids on both tiers. Each tier gets its own base anchor so the
  // upper tower's windows sit on the upper walls, not the lower block.
  const tiers = [
    {
      height: baseHeight,
      baseY: BASE_Y,
      halfW: HALF_W,
      halfH: HALF_H,
      rows: 5,
      columns: 4,
    },
    {
      height: upperHeight,
      baseY: upperBottomY,
      halfW: upperHalfW,
      halfH: upperHalfH,
      rows: 5,
      columns: 2,
    },
  ];

  for (const tier of tiers) {
    for (let row = 0; row < tier.rows; row += 1) {
      const v = 0.1 + row * (0.8 / tier.rows);
      for (let column = 0; column < tier.columns; column += 1) {
        const u = 0.08 + column * (0.84 / tier.columns);
        const du = 0.9 / tier.columns - 0.04;
        drawTierWindow(
          target,
          "left",
          tier,
          u,
          v,
          du,
          0.085,
          glass.glass,
          glass.frame,
          random() > 0.78,
        );
        drawTierWindow(
          target,
          "right",
          tier,
          u,
          v,
          du,
          0.085,
          glass.glass,
          glass.frame,
          random() > 0.78,
        );
      }
    }
  }

  drawAntenna(target, { roofFace: [upperRoof[0]] }, 16);
  // Beacon light.
  setPixel(target, BASE_X, upperRoof[0][1] + 3, "#ff8f6b");
  return target;
}

function drawTierWindow(target, side, tier, u, v, du, dv, glass, frame, lit) {
  const point = (uValue, vValue) => {
    if (side === "left") {
      return [
        BASE_X - tier.halfW + tier.halfW * uValue,
        tier.baseY - tier.halfH + tier.halfH * uValue - tier.height * vValue,
      ];
    }
    return [
      BASE_X + tier.halfW * uValue,
      tier.baseY - tier.halfH * uValue - tier.height * vValue,
    ];
  };
  const outer = [point(u, v), point(u + du, v), point(u + du, v + dv), point(u, v + dv)];
  fillPolygon(target, outer, frame);
  const inset = [
    point(u + 0.012, v + 0.02),
    point(u + du - 0.012, v + 0.02),
    point(u + du - 0.012, v + dv - 0.02),
    point(u + 0.012, v + dv - 0.02),
  ];
  fillPolygon(target, inset, lit ? GOLD : glass);
}

function drawLandmark() {
  const target = canvas(BUILDING_W, BUILDING_H);
  drawShadow(target, 1.1);
  const height = 82;
  const palette = {
    left: "#c0a878",
    right: "#e7d2a0",
    trim: "#8d7447",
    roof: GOLD,
    roofDark: GOLD_DARK,
    accent: "#fff3c8",
  };
  const geometry = drawBox(target, height, palette);
  drawFoundation(target, "#b8a077");

  // Stone corner quoins give the tower a civic, carved feel.
  for (let band = 0; band < 6; band += 1) {
    const v = 0.05 + band * 0.15;
    drawFaceWindow(target, "left", 0, v, 0.05, 0.06, height, shade(palette.left, 0.82), shade(palette.left, 0.82), false);
    drawFaceWindow(target, "right", 0.95, v, 0.05, 0.06, height, shade(palette.right, 1.06), shade(palette.right, 1.06), false);
  }

  // Corner clock: dark ring, cream face, gold hands.
  const topY = geometry.roofFace[0][1];
  const clockY = geometry.roofFace[2][1] + 14;
  const clockOuter = [
    [BASE_X - 11, clockY],
    [BASE_X, clockY - 6],
    [BASE_X + 11, clockY],
    [BASE_X, clockY + 6],
  ];
  fillPolygon(target, clockOuter, "#3c3325");
  fillDiamond(target, BASE_X, clockY, 9, 4.5, "#fdf3cf");
  for (const [dx, dy] of [[0, -3], [6, 0], [0, 3], [-6, 0]]) {
    setPixel(target, BASE_X + dx, clockY + dy, "#8d7447");
  }
  drawLine(target, BASE_X, clockY, BASE_X, clockY - 3, "#3c3325");
  drawLine(target, BASE_X, clockY, BASE_X + 3, clockY + 1, "#3c3325");
  setPixel(target, BASE_X, clockY, GOLD_DARK);

  const roofH = 16;
  const apex = [BASE_X, topY - roofH];
  const leftRoof = [geometry.roofFace[1], geometry.roofFace[2], apex];
  const rightRoof = [geometry.roofFace[2], geometry.roofFace[3], apex];
  fillPolygon(target, leftRoof, GOLD_DARK);
  fillPolygon(target, rightRoof, GOLD);
  strokePolygon(target, leftRoof, OUTLINE, 1);
  strokePolygon(target, rightRoof, OUTLINE, 1);
  // Sunlit ridge on the gold roof.
  drawLine(target, apex[0], apex[1], geometry.roofFace[3][0], geometry.roofFace[3][1], "#ffe9a8", 200);
  drawLine(target, apex[0], apex[1], apex[0], apex[1] - 12, OUTLINE);
  fillRect(target, apex[0] + 1, apex[1] - 11, 8, 5, "#b3e8a8");
  fillRect(target, apex[0] + 1, apex[1] - 10, 7, 3, "#77d68b");

  // Gold cornice along the wall tops.
  drawLine(target, geometry.roofFace[1][0], geometry.roofFace[1][1] + 1, BASE_X, geometry.roofFace[2][1] + 1, GOLD, 220);
  drawLine(target, BASE_X, geometry.roofFace[2][1] + 1, geometry.roofFace[3][0], geometry.roofFace[3][1] + 1, GOLD, 220);

  // Window grid below the clock.
  for (const v of [0.16, 0.33, 0.5]) {
    for (const u of [0.12, 0.55]) {
      drawFaceWindow(target, "left", u, v, 0.18, 0.1, height, GLASS_LIGHT, OUTLINE, true);
      drawFaceWindow(target, "right", u, v, 0.18, 0.1, height, GLASS_LIGHT, OUTLINE, false);
    }
  }

  // Entrance with a lit doorway and gold step.
  drawFaceWindow(target, "left", 0.38, 0, 0.24, 0.2, height, "#5d4630", OUTLINE);
  drawFaceWindow(target, "right", 0.38, 0, 0.24, 0.2, height, "#6b5238", OUTLINE);
  drawLine(target, BASE_X - 18, BASE_Y - HALF_H - 1, BASE_X, BASE_Y - 1, GOLD, 190);
  drawLine(target, BASE_X, BASE_Y - 1, BASE_X + 18, BASE_Y - HALF_H - 1, GOLD, 190);

  return target;
}

/* -------------------------------------------------------------------------- */
/*                                Decorations                                 */
/* -------------------------------------------------------------------------- */

function drawTree(variant) {
  const target = canvas(40, 56);
  const random = mulberry32(hash(`tree:${variant}`));
  const baseY = 54;
  drawSoftShadow(target, 19, baseY - 3, 12, 4, 1);
  // Trunk.
  fillRect(target, 19, baseY - 11, 3, 11, TRUNK);
  fillRect(target, 19, baseY - 11, 1, 11, shade(TRUNK, 0.78));
  // Canopy blobs.
  const leaf = LEAF[variant % LEAF.length];
  const blobs = [
    [20, 26, 12],
    [13, 32, 8],
    [27, 32, 8],
    [20, 39, 8],
    [15, 22, 6],
    [25, 22, 6],
  ];
  for (const [cx, cy, radius] of blobs) {
    fillDiamond(target, cx, cy, radius, Math.round(radius * 0.75), leaf);
  }
  // Sunlit upper-right cap and shadowed underside.
  fillDiamond(target, 24, 23, 8, 5, shade(leaf, 1.16));
  fillDiamond(target, 15, 38, 6, 3, shade(leaf, 0.82), 180);
  // Leaf speckles.
  for (let index = 0; index < 18; index += 1) {
    const x = 8 + Math.floor(random() * 25);
    const y = 16 + Math.floor(random() * 30);
    const index4 = (y * target.width + x) * 4;
    if (target.data[index4 + 3] > 0) {
      setPixel(target, x, y, random() > 0.5 ? shade(leaf, 1.2) : LEAF_DARK);
    }
  }
  outlineSilhouette(target, "#1c3021");
  return target;
}

function drawPine(variant) {
  const target = canvas(32, 58);
  const random = mulberry32(hash(`pine:${variant}`));
  drawSoftShadow(target, 16, 54, 9, 3, 1);
  fillRect(target, 15, 48, 2, 9, TRUNK);
  const layers = [
    { y: 46, w: 12, h: 10, color: "#2e6840" },
    { y: 37, w: 10, h: 10, color: "#37784a" },
    { y: 28, w: 8, h: 10, color: "#418a54" },
    { y: 19, w: 6, h: 9, color: "#4d9a5f" },
  ];
  for (const layer of layers) {
    fillPolygon(
      target,
      [
        [16, layer.y - layer.h],
        [16 + layer.w, layer.y],
        [16, layer.y + 3],
        [16 - layer.w, layer.y],
      ],
      layer.color,
    );
    strokePolygon(
      target,
      [
        [16, layer.y - layer.h],
        [16 + layer.w, layer.y],
        [16, layer.y + 3],
        [16 - layer.w, layer.y],
      ],
      OUTLINE,
      1,
    );
  }
  for (let index = 0; index < 6; index += 1) {
    setPixel(target, 10 + Math.floor(random() * 13), 20 + Math.floor(random() * 25), "#63b06f");
  }
  return target;
}

function drawBush(variant) {
  const target = canvas(28, 22);
  const random = mulberry32(hash(`bush:${variant}`));
  drawSoftShadow(target, 14, 19, 9, 2.5, 1);
  fillDiamond(target, 14, 13, 11, 7, variant === 1 ? "#4f9a5c" : "#3f7d4c");
  fillDiamond(target, 17, 11, 6, 4, "#63ad6b");
  for (let index = 0; index < 6; index += 1) {
    setPixel(target, 5 + Math.floor(random() * 18), 8 + Math.floor(random() * 10), random() > 0.5 ? "#78bd7e" : "#2a5a35");
  }
  if (variant === 1) {
    setPixel(target, 10, 9, "#f2c66d");
    setPixel(target, 17, 13, "#f7e7b0");
  }
  outlineSilhouette(target, "#1c3021");
  return target;
}

function drawFlowers(variant) {
  const target = canvas(28, 20);
  const random = mulberry32(hash(`flowers:${variant}`));
  fillDiamond(target, 14, 14, 11, 5, "#4e8a57");
  const colors = variant === 0 ? ["#f2c66d", "#f7e7b0"] : ["#e9a6a0", "#c9ddff", "#f2c66d"];
  for (let index = 0; index < 9; index += 1) {
    const x = 5 + Math.floor(random() * 18);
    const y = 9 + Math.floor(random() * 8);
    setPixel(target, x, y, colors[Math.floor(random() * colors.length)]);
    setPixel(target, x, y + 1, "#3f7d4c");
  }
  return target;
}

function drawBench() {
  const target = canvas(30, 18);
  drawSoftShadow(target, 15, 15, 12, 3, 0.9);
  fillRect(target, 4, 9, 22, 2, "#8f6d4c");
  fillRect(target, 4, 5, 22, 2, "#a9825c");
  fillRect(target, 6, 11, 2, 4, "#5e4732");
  fillRect(target, 22, 11, 2, 4, "#5e4732");
  fillRect(target, 4, 7, 22, 1, "#5e4732", 170);
  return target;
}

function drawLamp() {
  const target = canvas(16, 44);
  drawSoftShadow(target, 8, 41, 6, 2, 0.9);
  fillRect(target, 7, 16, 2, 26, "#4d5a4d");
  fillRect(target, 5, 40, 6, 2, "#3d493d");
  fillRect(target, 4, 9, 8, 8, "#38483c");
  fillRect(target, 5, 10, 6, 5, "#ffe9a3");
  setPixel(target, 6, 11, "#fff8d8");
  fillRect(target, 4, 8, 8, 1, "#2a352c");
  return target;
}

function drawFountain() {
  const target = canvas(36, 30);
  drawSoftShadow(target, 18, 24, 15, 6, 1);
  fillDiamond(target, 18, 19, 14, 7, STONE);
  fillDiamond(target, 18, 19, 12, 5, WATER_DARK);
  fillDiamond(target, 18, 19, 10, 4, WATER);
  fillDiamond(target, 18, 19, 4, 2, "#8fdcdf");
  strokeDiamond(target, 18, 19, 14, 7, OUTLINE, 1);
  // Water jets.
  setPixel(target, 18, 12, "#bff0f2");
  setPixel(target, 17, 13, WATER);
  setPixel(target, 19, 13, WATER);
  setPixel(target, 16, 15, WATER);
  setPixel(target, 20, 15, WATER);
  setPixel(target, 18, 15, "#d6fbfb");
  return target;
}

function drawPlanter() {
  const target = canvas(22, 22);
  drawSoftShadow(target, 11, 19, 8, 2.5, 0.9);
  fillRect(target, 5, 12, 12, 7, "#8f6d4c");
  fillRect(target, 5, 12, 12, 2, "#a9825c");
  fillDiamond(target, 11, 10, 7, 4, "#4f9a5c");
  setPixel(target, 8, 8, "#f2c66d");
  setPixel(target, 14, 10, "#f7e7b0");
  return target;
}

function drawFlag() {
  const target = canvas(22, 40);
  fillRect(target, 5, 4, 2, 34, "#6b7280");
  fillRect(target, 7, 5, 11, 7, "#77d68b");
  fillRect(target, 7, 5, 11, 2, "#b3e8a8");
  setPixel(target, 12, 8, "#17231c");
  setPixel(target, 17, 8, "#17231c");
  fillRect(target, 3, 36, 6, 2, "#3d493d");
  return target;
}

/* -------------------------------------------------------------------------- */
/*                              Asset collection                              */
/* -------------------------------------------------------------------------- */

function generateAssets() {
  const assets = new Map();
  const add = (key, target) => {
    assets.set(key, target);
    return target;
  };

  const groundKinds = ["grass", "grass_busy", "park"];
  for (const kind of groundKinds) {
    for (let variant = 0; variant < 3; variant += 1) {
      add(`ground_${kind}_${variant}`, drawGround(kind, variant));
    }
  }
  add("ground_plaza", drawGround("plaza", 0));
  add("ground_future", drawGround("future", 0));
  add("ground_path", drawGround("path", 0));

  const buildingKinds = ["house", "residential", "shop", "office", "skyscraper"];
  for (const kind of buildingKinds) {
    for (let variant = 0; variant < 3; variant += 1) {
      let target;
      if (kind === "house") target = drawHouse(variant);
      else if (kind === "residential") target = drawResidential(variant);
      else if (kind === "shop") target = drawShop(variant);
      else if (kind === "office") target = drawOffice(variant);
      else target = drawSkyscraper(variant);
      add(`building_${kind}_${variant}`, target);
    }
  }
  add("building_landmark", drawLandmark());

  add("deco_tree_0", drawTree(0));
  add("deco_tree_1", drawTree(1));
  add("deco_tree_2", drawTree(2));
  add("deco_pine_0", drawPine(0));
  add("deco_pine_1", drawPine(1));
  add("deco_bush_0", drawBush(0));
  add("deco_bush_1", drawBush(1));
  add("deco_flowers_0", drawFlowers(0));
  add("deco_flowers_1", drawFlowers(1));
  add("deco_bench", drawBench());
  add("deco_lamp", drawLamp());
  add("deco_fountain", drawFountain());
  add("deco_planter", drawPlanter());
  add("deco_flag", drawFlag());

  return assets;
}

/* -------------------------------------------------------------------------- */
/*                                PNG helpers                                 */
/* -------------------------------------------------------------------------- */

function writePng(target, filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, PNG.sync.write(target.png, { colorType: 6 }));
}

function blit(target, source, dx, dy, scale = 1) {
  for (let y = 0; y < source.height; y += 1) {
    for (let x = 0; x < source.width; x += 1) {
      const sourceIndex = (y * source.width + x) * 4;
      const alpha = source.data[sourceIndex + 3];
      if (alpha === 0) continue;
      const hex = `#${source.data[sourceIndex].toString(16).padStart(2, "0")}${source.data[sourceIndex + 1]
        .toString(16)
        .padStart(2, "0")}${source.data[sourceIndex + 2].toString(16).padStart(2, "0")}`;
      if (scale === 1) {
        setPixel(target, dx + x, dy + y, hex, alpha);
      } else {
        fillRect(target, dx + x * scale, dy + y * scale, scale, scale, hex, alpha);
      }
    }
  }
}

/** Deterministic pseudo-activity used by the marketing previews only. */
function previewCount(column, row, columns, rows) {
  const peak = Math.max(
    2,
    12 -
      Math.abs(column - Math.floor(columns / 2)) * 2 -
      Math.abs(row - Math.floor(rows / 2)),
  );
  const noise = (column * 13 + row * 7) % 5;
  return Math.max(0, peak - 4 + noise);
}

function previewGroundKey(column, row, columns, rows) {
  const edge = column === 0 || row === 0 || column === columns - 1 || row === rows - 1;
  if (edge) return "ground_path";
  const count = previewCount(column, row, columns, rows);
  const variant = (column * 7 + row * 3) % 3;
  if (count === 0) return `ground_park_${variant}`;
  if (count >= 7) return `ground_grass_busy_${variant}`;
  return `ground_grass_${variant}`;
}

function composePreview(assets, options) {
  const { columns, rows, scale, width, height, originX, originY } = options;
  const target = canvas(width, height);

  // Soft dotted ground haze behind the city.
  for (let y = 0; y < height; y += 6) {
    for (let x = 0; x < width; x += 6) {
      if ((x + y) % 12 === 0) setPixel(target, x, y, "#223128", 60);
    }
  }

  // Ground layer.
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = originX + (column - row) * 32 * scale;
      const y = originY + (column + row) * 16 * scale;
      const ground = assets.get(previewGroundKey(column, row, columns, rows));
      blit(target, ground, x - 32 * scale, y - 16 * scale, scale);
    }
  }

  const items = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const x = originX + (column - row) * 32 * scale;
      const y = originY + (column + row) * 16 * scale;
      const depth = column + row;

      if (column === 0 || row === 0 || column === columns - 1 || row === rows - 1) {
        if ((column * 3 + row * 5) % 4 === 0) {
          items.push({
            depth,
            draw: () => {
              const kind = (column + row) % 3 === 0 ? "deco_bench" : "deco_lamp";
              const deco = assets.get(kind);
              blit(target, deco, x - (deco.width * scale) / 2, y + 8 * scale - deco.height * scale, scale);
            },
          });
        }
        continue;
      }

      const count = previewCount(column, row, columns, rows);
      if (count === 0) {
        if ((column + row) % 3 === 0) {
          items.push({
            depth,
            draw: () => {
              const deco = assets.get((column * 2 + row) % 5 === 0 ? "deco_fountain" : "deco_tree_1");
              blit(target, deco, x - (deco.width * scale) / 2, y + 10 * scale - deco.height * scale, scale);
            },
          });
        }
        continue;
      }

      const rule =
        count >= 11
          ? "skyscraper"
          : count >= 7
            ? "office"
            : count >= 4
              ? "shop"
              : count >= 2
                ? "residential"
                : "house";
      const variant = (column * 3 + row * 5) % 3;
      const building = assets.get(`building_${rule}_${variant}`);
      items.push({
        depth,
        draw: () => {
          blit(
            target,
            building,
            x - (building.width * scale) / 2,
            y + 16 * scale - building.height * scale,
            scale,
          );
        },
      });
    }
  }

  items.sort((a, b) => a.depth - b.depth);
  for (const item of items) item.draw();
  return target;
}

/* -------------------------------------------------------------------------- */
/*                                   Main                                     */
/* -------------------------------------------------------------------------- */

function main() {
  const assets = generateAssets();
  const manifest = [];

  for (const [key, target] of assets.entries()) {
    let folder = "decorations";
    if (key.startsWith("ground_")) folder = "tiles";
    else if (key.startsWith("building_")) folder = "buildings";
    const relative = `assets/${folder}/${key}.png`;
    writePng(target, path.join(PUBLIC_DIR, folder, `${key}.png`));
    manifest.push({ key, path: `/${relative}` });
  }

  const hero = composePreview(assets, {
    columns: 18,
    rows: 5,
    scale: 2,
    width: 1500,
    height: 950,
    originX: 334,
    originY: 240,
  });
  writePng(hero, path.join(PUBLIC_DIR, "previews", "hero-city.png"));

  const example = composePreview(assets, {
    columns: 13,
    rows: 6,
    scale: 2,
    width: 1200,
    height: 900,
    originX: 376,
    originY: 230,
  });
  writePng(example, path.join(PUBLIC_DIR, "previews", "example-city.png"));

  manifest.sort((a, b) => a.key.localeCompare(b.key));
  const manifestSource = `/**
 * Generated by scripts/generate-assets.mjs. Do not edit by hand.
 * Texture keys are shared by the Phaser preloader and the world generator.
 */
export interface AssetManifestEntry {
  key: string;
  path: string;
}

export const ASSET_MANIFEST: readonly AssetManifestEntry[] = [
${manifest.map((entry) => `  { key: "${entry.key}", path: "${entry.path}" },`).join("\n")}
] as const;
`;
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, manifestSource);

  console.log(`Generated ${manifest.length} sprites and 2 preview images.`);
}

main();
