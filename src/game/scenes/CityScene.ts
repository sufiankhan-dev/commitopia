import * as Phaser from "phaser";
import { CameraSystem } from "@/game/systems/CameraSystem";
import { InteractionSystem } from "@/game/systems/InteractionSystem";
import { TILE_HEIGHT, TILE_WIDTH } from "@/game/config";
import type { CityTile, GeneratedCity } from "@/game/types/game.types";
import { createDeterministicRandom } from "@/game/utils/deterministicRandom";
import { toDateKey } from "@/lib/dates";

const MAX_CAPTURE_WAIT_MS = 6_000;

export class CityScene extends Phaser.Scene {
  private city!: GeneratedCity;
  private readOnly = false;
  private reducedMotion = false;
  private cameraSystem?: CameraSystem;
  private interaction?: InteractionSystem;
  private worldBounds!: Phaser.Geom.Rectangle;

  constructor() {
    super({ key: "CityScene" });
  }

  create(): void {
    try {
      this.city = this.game.registry.get("commitopia:city") as GeneratedCity;
      this.readOnly = Boolean(this.game.registry.get("commitopia:readOnly"));
      this.reducedMotion = this.prefersReducedMotion();

      if (!this.city) {
        throw new Error("City data is missing");
      }

      this.cameras.main.setBackgroundColor("#101713");
      this.game.canvas.style.cursor = "grab";
      this.buildWorld();

      this.worldBounds = this.computeWorldBounds();
      this.cameraSystem = new CameraSystem(this, this.worldBounds);
      this.cameraSystem.init();

      this.interaction = new InteractionSystem(
        this,
        this.city,
        this.cameraSystem.dragState,
        (tile) => this.game.events.emit("commitopia:tile-selected", tile),
        this.readOnly,
        this.reducedMotion,
      );
      this.interaction.init();

      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());

      this.game.events.emit("commitopia:ready");

      const initialTile = this.findInitialTile();
      if (initialTile) {
        this.interaction.selectTile(initialTile);
      }
    } catch (error) {
      console.error("Commitopia city scene failed to initialise", error);
      this.game.events.emit(
        "commitopia:error",
        "The city could not be rendered in this browser. Try refreshing or enabling WebGL.",
      );
    }
  }

  resetView(): void {
    this.cameraSystem?.reset();
  }

  zoomBy(factor: number): void {
    this.cameraSystem?.zoomBy(factor);
  }

  moveSelection(deltaColumn: number, deltaRow: number): void {
    const tile = this.interaction?.moveSelection(deltaColumn, deltaRow);
    if (!tile) return;
    const x = (tile.column - tile.row) * (TILE_WIDTH / 2);
    const y = (tile.column + tile.row) * (TILE_HEIGHT / 2);
    this.cameraSystem?.focusWorldPoint(x, y, this.reducedMotion);
  }

  private prefersReducedMotion(): boolean {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  async captureCity(): Promise<HTMLImageElement> {
    const camera = this.cameras.main;
    const saved = {
      zoom: camera.zoom,
      scrollX: camera.scrollX,
      scrollY: camera.scrollY,
    };
    const interaction = this.interaction;
    interaction?.setSelectionVisible(false);

    camera.setZoom(this.cameraSystem?.getFitZoom() ?? camera.zoom);
    camera.centerOn(this.worldBounds.centerX, this.worldBounds.centerY);

    try {
      const snapshot = await new Promise<HTMLImageElement>((resolve, reject) => {
        const timeout = window.setTimeout(() => {
          reject(new Error("Snapshot timed out"));
        }, MAX_CAPTURE_WAIT_MS);

        this.game.renderer.snapshot((result) => {
          window.clearTimeout(timeout);
          if (result instanceof HTMLImageElement) {
            resolve(result);
          } else {
            reject(new Error("Snapshot was not an image"));
          }
        }, "image/png");
      });
      return snapshot;
    } finally {
      camera.setZoom(saved.zoom);
      camera.scrollX = saved.scrollX;
      camera.scrollY = saved.scrollY;
      interaction?.setSelectionVisible(true);
    }
  }

  private findInitialTile(): CityTile | null {
    const today = toDateKey(new Date());
    const todayTile = this.city.tiles.find((tile) => tile.date === today && !tile.isFuture);
    if (todayTile) return todayTile;
    const past = this.city.tiles
      .filter((tile) => !tile.isFuture)
      .sort((a, b) => b.date.localeCompare(a.date));
    return past[0] ?? this.city.tiles[0] ?? null;
  }

  private buildWorld(): void {
    const width = this.city.width;
    const height = this.city.height;

    // A ring of paved streets frames the city block.
    for (let row = -1; row <= height; row += 1) {
      for (let column = -1; column <= width; column += 1) {
        const isBorder =
          column < 0 || row < 0 || column >= width || row >= height;
        if (!isBorder) continue;
        const x = (column - row) * (TILE_WIDTH / 2);
        const y = (column + row) * (TILE_HEIGHT / 2);
        this.add.image(x, y, "ground_path").setDepth(0);
        this.addBorderDecor(column, row, x, y);
      }
    }

    for (const tile of this.city.tiles) {
      const x = (tile.column - tile.row) * (TILE_WIDTH / 2);
      const y = (tile.column + tile.row) * (TILE_HEIGHT / 2);
      const depth = (tile.column + tile.row) * 10;

      const ground = this.add.image(x, y, tile.groundTexture).setDepth(0);
      ground.setData("tileKey", `${tile.column},${tile.row}`);

      if (tile.buildingTexture) {
        const building = this.add
          .image(x, y + TILE_HEIGHT / 2, tile.buildingTexture)
          .setOrigin(0.5, 1)
          .setDepth(depth + 5);
        building.setData("tileKey", `${tile.column},${tile.row}`);
        building.setInteractive({ useHandCursor: true });
        if (tile.isLandmark && !this.reducedMotion) {
          this.tweens.add({
            targets: building,
            y: building.y - 1.5,
            duration: 2200,
            yoyo: true,
            repeat: -1,
            ease: Phaser.Math.Easing.Sine.InOut,
          });
        }
      }

      for (const decoration of tile.decorations) {
        const decorationImage = this.add
          .image(
            x + decoration.offsetX,
            y + TILE_HEIGHT / 2 - 3 + decoration.offsetY,
            decoration.texture,
          )
          .setOrigin(0.5, 1)
          .setScale(decoration.scale)
          .setDepth(depth + 7);
        decorationImage.setData("tileKey", `${tile.column},${tile.row}`);
        decorationImage.setInteractive({ useHandCursor: true });
      }
    }

    // A small gold pennant marks today so the map always has an anchor.
    const today = toDateKey(new Date());
    const todayTile = this.city.tiles.find((tile) => tile.date === today);
    if (todayTile && !todayTile.isLandmark) {
      const x = (todayTile.column - todayTile.row) * (TILE_WIDTH / 2);
      const y = (todayTile.column + todayTile.row) * (TILE_HEIGHT / 2);
      this.add
        .image(x - 22, y + TILE_HEIGHT / 2, "deco_flag")
        .setOrigin(0.5, 1)
        .setScale(0.85)
        .setDepth((todayTile.column + todayTile.row) * 10 + 8);
    }
  }

  /**
   * The paved ring reads as a promenade, so it is furnished with lamps,
   * benches and planters instead of trees growing out of the pavement.
   */
  private addBorderDecor(column: number, row: number, x: number, y: number): void {
    const random = createDeterministicRandom(`border:${column}:${row}:${this.city.seed}`);
    if (random() > 0.18) return;
    const roll = random();
    const texture = roll < 0.6 ? "deco_lamp" : roll < 0.86 ? "deco_bench" : "deco_planter";
    this.add
      .image(x, y + TILE_HEIGHT / 2, texture)
      .setOrigin(0.5, 1)
      .setScale(0.85 + random() * 0.2)
      .setDepth((column + row) * 10 + 3);
  }

  private computeWorldBounds(): Phaser.Geom.Rectangle {
    const minX = (-1 - this.city.height) * (TILE_WIDTH / 2) - TILE_WIDTH / 2;
    const maxX = (this.city.width + 1) * (TILE_WIDTH / 2) + TILE_WIDTH / 2;
    const minY = (-1 + -1) * (TILE_HEIGHT / 2) - 190;
    const maxY = (this.city.width + this.city.height) * (TILE_HEIGHT / 2) + 64;

    return new Phaser.Geom.Rectangle(minX, minY, maxX - minX, maxY - minY);
  }

  private cleanup(): void {
    this.interaction?.destroy();
    this.cameraSystem?.destroy();
    this.interaction = undefined;
    this.cameraSystem = undefined;
    this.game.canvas.style.cursor = "default";
  }
}
