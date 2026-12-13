import * as Phaser from "phaser";
import { buildingLabel } from "@/game/data/buildingRules";
import { TILE_HEIGHT, TILE_WIDTH } from "@/game/config";
import type { DragState } from "@/game/systems/CameraSystem";
import type { CityTile, GeneratedCity, SelectedTile } from "@/game/types/game.types";

/**
 * Hit testing, hover feedback and tile selection. Selection is reported through
 * a callback so React can render details without the scene knowing about React.
 */
export class InteractionSystem {
  private readonly selectionGraphics: Phaser.GameObjects.Graphics;
  private readonly hoverGraphics: Phaser.GameObjects.Graphics;
  private selectedKey: string | null = null;
  private hoverKey: string | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly city: GeneratedCity,
    private readonly dragState: DragState,
    private readonly onSelect: (tile: SelectedTile) => void,
    private readonly readOnly: boolean,
    private readonly reducedMotion = false,
  ) {
    this.selectionGraphics = scene.add.graphics().setDepth(100_000);
    this.hoverGraphics = scene.add.graphics().setDepth(99_999);

    // A slow pulse keeps the selected plot readable while panning the city.
    // Users who ask for reduced motion get a steady ring instead.
    if (!this.reducedMotion) {
      scene.tweens.add({
        targets: this.selectionGraphics,
        alpha: { from: 1, to: 0.55 },
        duration: 1000,
        yoyo: true,
        repeat: -1,
        ease: Phaser.Math.Easing.Sine.InOut,
      });
    }
  }

  init(): void {
    this.scene.input.on(Phaser.Input.Events.POINTER_UP, this.handlePointerUp);
    this.scene.input.on(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove);
    this.scene.input.on(Phaser.Input.Events.GAME_OUT, this.handleGameOut);
  }

  destroy(): void {
    this.scene.input.off(Phaser.Input.Events.POINTER_UP, this.handlePointerUp);
    this.scene.input.off(Phaser.Input.Events.POINTER_MOVE, this.handlePointerMove);
    this.scene.input.off(Phaser.Input.Events.GAME_OUT, this.handleGameOut);
    this.scene.tweens.killTweensOf(this.selectionGraphics);
    this.selectionGraphics.destroy();
    this.hoverGraphics.destroy();
  }

  selectTile(tile: CityTile): void {
    this.selectedKey = `${tile.column},${tile.row}`;
    this.drawHighlight(this.selectionGraphics, tile, 0.16, 1, 2);
    this.onSelect(this.toSelectedTile(tile));
  }

  /**
   * Moves the selection by grid steps (column = week, row = weekday). Used by
   * the keyboard controls so the world is explorable without a pointer.
   */
  moveSelection(deltaColumn: number, deltaRow: number): CityTile | null {
    const current = this.selectedKey ? this.city.tilesByKey[this.selectedKey] : null;
    const base = current ?? this.defaultTile();
    if (!base) return null;

    const column = Phaser.Math.Clamp(base.column + deltaColumn, 0, this.city.width - 1);
    const row = Phaser.Math.Clamp(base.row + deltaRow, 0, this.city.height - 1);
    const next = this.city.tilesByKey[`${column},${row}`] ?? base;

    this.selectTile(next);
    return next;
  }

  private defaultTile(): CityTile | null {
    return this.city.tiles[0] ?? null;
  }

  setSelectionVisible(visible: boolean): void {
    this.selectionGraphics.setVisible(visible);
    this.hoverGraphics.setVisible(visible);
  }

  private readonly handlePointerUp = (pointer: Phaser.Input.Pointer) => {
    if (pointer.button !== 0) return;
    if (this.dragState.dragged) return;
    const tile = this.tileAtPointer(pointer);
    if (tile) {
      this.selectTile(tile);
    }
  };

  private readonly handlePointerMove = (pointer: Phaser.Input.Pointer) => {
    if (pointer.isDown) return;
    const tile = this.tileAtPointer(pointer);
    const key = tile ? `${tile.column},${tile.row}` : null;
    if (key === this.hoverKey) return;
    this.hoverKey = key;
    this.hoverGraphics.clear();
    if (tile) {
      this.drawHighlight(this.hoverGraphics, tile, 0.09, 0.85, 1);
      this.scene.game.canvas.style.cursor = "pointer";
    } else {
      this.scene.game.canvas.style.cursor = "grab";
    }
  };

  private readonly handleGameOut = () => {
    this.hoverKey = null;
    this.hoverGraphics.clear();
  };

  private tileAtPointer(pointer: Phaser.Input.Pointer): CityTile | null {
    const camera = this.scene.cameras.main;
    const hits = this.scene.input.hitTestPointer(pointer);
    let best: CityTile | null = null;
    let bestDepth = -Infinity;

    for (const gameObject of hits) {
      const key = gameObject.getData("tileKey");
      if (typeof key !== "string") continue;
      const tile = this.city.tilesByKey[key];
      if (!tile) continue;
      const depth =
        "depth" in gameObject && typeof gameObject.depth === "number"
          ? gameObject.depth
          : 0;
      if (depth > bestDepth) {
        best = tile;
        bestDepth = depth;
      }
    }
    if (best) return best;

    const world = camera.getWorldPoint(pointer.x, pointer.y);
    const column = Math.round((world.x / (TILE_WIDTH / 2) + world.y / (TILE_HEIGHT / 2)) / 2);
    const row = Math.round((world.y / (TILE_HEIGHT / 2) - world.x / (TILE_WIDTH / 2)) / 2);
    return this.city.tilesByKey[`${column},${row}`] ?? null;
  }

  private drawHighlight(
    graphics: Phaser.GameObjects.Graphics,
    tile: CityTile,
    fillAlpha: number,
    lineAlpha: number,
    lineWidth: number,
  ): void {
    const x = (tile.column - tile.row) * (TILE_WIDTH / 2);
    const y = (tile.column + tile.row) * (TILE_HEIGHT / 2);
    const halfWidth = TILE_WIDTH / 2 - 1;
    const halfHeight = TILE_HEIGHT / 2 - 1;

    graphics.clear();
    graphics.setDepth(100_000 + y);

    graphics.fillStyle(0xf2c66d, fillAlpha);
    this.traceTilePath(graphics, x, y, halfWidth, halfHeight);
    graphics.fillPath();

    // Dark halo first so the gold ring stays legible on bright lawns.
    graphics.lineStyle(lineWidth + 2, 0x0a120d, lineAlpha * 0.45);
    this.traceTilePath(graphics, x, y, halfWidth, halfHeight);
    graphics.strokePath();

    graphics.lineStyle(lineWidth, 0xf2c66d, lineAlpha);
    this.traceTilePath(graphics, x, y, halfWidth, halfHeight);
    graphics.strokePath();
  }

  private traceTilePath(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    halfWidth: number,
    halfHeight: number,
  ): void {
    graphics.beginPath();
    graphics.moveTo(x, y - halfHeight);
    graphics.lineTo(x + halfWidth, y);
    graphics.lineTo(x, y + halfHeight);
    graphics.lineTo(x - halfWidth, y);
    graphics.closePath();
  }

  private toSelectedTile(tile: CityTile): SelectedTile {
    return {
      date: tile.date,
      contributionCount: tile.contributionCount,
      weekday: tile.weekday,
      buildingType: tile.buildingType,
      buildingLabel: buildingLabel(tile.buildingType, {
        isLandmark: tile.isLandmark,
        isFuture: tile.isFuture,
      }),
      xp: tile.xp,
      isFuture: tile.isFuture,
      isLandmark: tile.isLandmark,
    };
  }

  get isReadOnly(): boolean {
    return this.readOnly;
  }

  get selectedTileKey(): string | null {
    return this.selectedKey;
  }
}
