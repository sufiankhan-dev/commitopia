import * as Phaser from "phaser";

/** Boot is intentionally tiny: Phaser is ready, move on to asset loading. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  create(): void {
    this.scene.start("PreloadScene");
  }
}
