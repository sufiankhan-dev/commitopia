import * as Phaser from "phaser";
import { createGameConfig } from "@/game/config";
import type { CityScene } from "@/game/scenes/CityScene";
import { generateCity } from "@/game/systems/WorldGenerator";
import type {
  CityGameController,
  CityGameOptions,
  SelectedTile,
} from "@/game/types/game.types";

const READY_EVENT = "commitopia:ready";
const TILE_EVENT = "commitopia:tile-selected";
const ERROR_EVENT = "commitopia:error";

/**
 * Creates the Phaser game and returns a tiny imperative controller for React.
 * This module (and therefore Phaser) is only ever imported in the browser.
 */
export function createCityGame(options: CityGameOptions): CityGameController {
  const city = generateCity(options.calendar, options.username);
  let destroyed = false;

  const game = new Phaser.Game(
    createGameConfig(options.parent, {
      city,
      readOnly: options.readOnly,
    }),
  );

  const onReady = () => {
    if (!destroyed) options.onReady?.();
  };
  const onTileSelected = (tile: SelectedTile) => {
    if (!destroyed) options.onTileSelected?.(tile);
  };
  const onError = (message: string) => {
    if (!destroyed) {
      options.onError?.(typeof message === "string" ? message : "The city failed to load.");
    }
  };

  game.events.on(READY_EVENT, onReady);
  game.events.on(TILE_EVENT, onTileSelected);
  game.events.on(ERROR_EVENT, onError);

  const getCityScene = (): CityScene => {
    const scene = game.scene.getScene("CityScene");
    if (!scene) {
      throw new Error("The city scene is not running yet.");
    }
    return scene as CityScene;
  };

  return {
    resetView: () => {
      if (destroyed) return;
      try {
        getCityScene().resetView();
      } catch {
        // The scene may still be booting; there is nothing to reset yet.
      }
    },
    zoomBy: (factor: number) => {
      if (destroyed) return;
      try {
        getCityScene().zoomBy(factor);
      } catch {
        // Ignore zoom input before the scene is ready.
      }
    },
    moveSelection: (deltaColumn: number, deltaRow: number) => {
      if (destroyed) return;
      try {
        getCityScene().moveSelection(deltaColumn, deltaRow);
      } catch {
        // Ignore navigation input before the scene is ready.
      }
    },
    capture: async () => {
      if (destroyed) {
        throw new Error("The city is no longer available.");
      }
      return getCityScene().captureCity();
    },
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      game.events.off(READY_EVENT, onReady);
      game.events.off(TILE_EVENT, onTileSelected);
      game.events.off(ERROR_EVENT, onError);
      game.destroy(true, false);
    },
  };
}
