import * as Phaser from "phaser";
import { BootScene } from "@/game/scenes/BootScene";
import { PreloadScene } from "@/game/scenes/PreloadScene";
import { CityScene } from "@/game/scenes/CityScene";
import type { GeneratedCity } from "@/game/types/game.types";

export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;
export const WORLD_ORIGIN_X = 0;
export const WORLD_ORIGIN_Y = 0;

export interface GameRegistryPayload {
  city: GeneratedCity;
  readOnly: boolean;
}

export function createGameConfig(
  parent: HTMLElement,
  payload: GameRegistryPayload,
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    backgroundColor: "#101713",
    transparent: false,
    banner: false,
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    render: {
      antialias: false,
      pixelArt: true,
      roundPixels: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    audio: { noAudio: true },
    scene: [BootScene, PreloadScene, CityScene],
    callbacks: {
      preBoot: (game) => {
        game.registry.set("commitopia:city", payload.city);
        game.registry.set("commitopia:readOnly", payload.readOnly);
      },
    },
  };
}
