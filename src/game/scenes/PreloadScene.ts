import * as Phaser from "phaser";
import { ASSET_MANIFEST } from "@/game/data/assetManifest";

export class PreloadScene extends Phaser.Scene {
  private loadFailed = false;

  constructor() {
    super({ key: "PreloadScene" });
  }

  preload(): void {
    for (const asset of ASSET_MANIFEST) {
      this.load.image(asset.key, asset.path);
    }

    this.load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, (file: Phaser.Loader.File) => {
      this.loadFailed = true;
      this.game.events.emit(
        "commitopia:error",
        `A city texture failed to load (${file.key}). Please refresh the page.`,
      );
    });

    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      if (!this.loadFailed) {
        this.scene.start("CityScene");
      }
    });
  }
}
