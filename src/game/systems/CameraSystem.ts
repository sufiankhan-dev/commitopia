import * as Phaser from "phaser";

export interface DragState {
  dragged: boolean;
  downX: number;
  downY: number;
}

/**
 * Camera controls: drag to pan, wheel to zoom, pinch to zoom, and a fit-to-city
 * reset. It is deliberately isolated from React.
 */
export class CameraSystem {
  readonly dragState: DragState = { dragged: false, downX: 0, downY: 0 };

  private camera: Phaser.Cameras.Scene2D.Camera;
  private readonly activePointers = new Map<number, { x: number; y: number }>();
  private pinchStartDistance: number | null = null;
  private pinchStartZoom = 1;
  private fitZoom = 1;
  private minZoom = 0.2;
  private maxZoom = 2.4;
  private hasUserInteracted = false;

  private readonly onPointerDown = (pointer: Phaser.Input.Pointer) => {
    if (pointer.button !== 0) return;
    this.activePointers.set(pointer.id, { x: pointer.x, y: pointer.y });
    this.dragState.dragged = false;
    this.dragState.downX = pointer.x;
    this.dragState.downY = pointer.y;
    if (this.activePointers.size >= 2) {
      this.pinchStartDistance = null;
      this.dragState.dragged = true;
    }
  };

  private readonly onPointerMove = (pointer: Phaser.Input.Pointer) => {
    if (!this.activePointers.has(pointer.id)) return;
    const previous = this.activePointers.get(pointer.id);
    if (!previous) return;
    this.activePointers.set(pointer.id, { x: pointer.x, y: pointer.y });

    if (this.activePointers.size >= 2) {
      this.handlePinch();
      return;
    }

    if (!pointer.isDown) return;
    const totalDistance = Math.hypot(
      pointer.x - this.dragState.downX,
      pointer.y - this.dragState.downY,
    );
    if (totalDistance > 5) {
      this.dragState.dragged = true;
      this.hasUserInteracted = true;
      this.camera.scrollX -= (pointer.x - previous.x) / this.camera.zoom;
      this.camera.scrollY -= (pointer.y - previous.y) / this.camera.zoom;
      this.clampScroll();
    }
  };

  private readonly onPointerUp = (pointer: Phaser.Input.Pointer) => {
    this.activePointers.delete(pointer.id);
    if (this.activePointers.size < 2) {
      this.pinchStartDistance = null;
    }
  };

  private readonly onWheel = (
    pointer: Phaser.Input.Pointer,
    _gameObjects: Phaser.GameObjects.GameObject[],
    _deltaX: number,
    deltaY: number,
  ) => {
    pointer.event?.preventDefault?.();
    this.hasUserInteracted = true;
    this.zoomAtPointer(pointer.x, pointer.y, deltaY > 0 ? 0.88 : 1.14);
  };

  private readonly onResize = () => {
    if (!this.hasUserInteracted) {
      this.fit(false);
    }
  };

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly bounds: Phaser.Geom.Rectangle,
  ) {
    this.camera = scene.cameras.main;
  }

  init(): void {
    this.computeZoomLimits();
    this.fit(false);

    const input = this.scene.input;
    input.on(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown);
    input.on(Phaser.Input.Events.POINTER_MOVE, this.onPointerMove);
    input.on(Phaser.Input.Events.POINTER_UP, this.onPointerUp);
    input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onPointerUp);
    input.on(Phaser.Input.Events.GAME_OUT, this.onPointerUp);
    input.on(Phaser.Input.Events.POINTER_WHEEL, this.onWheel);
    this.scene.scale.on(Phaser.Scale.Events.RESIZE, this.onResize);
  }

  destroy(): void {
    const input = this.scene.input;
    input.off(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown);
    input.off(Phaser.Input.Events.POINTER_MOVE, this.onPointerMove);
    input.off(Phaser.Input.Events.POINTER_UP, this.onPointerUp);
    input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onPointerUp);
    input.off(Phaser.Input.Events.GAME_OUT, this.onPointerUp);
    input.off(Phaser.Input.Events.POINTER_WHEEL, this.onWheel);
    this.scene.scale.off(Phaser.Scale.Events.RESIZE, this.onResize);
  }

  getFitZoom(): number {
    return this.fitZoom;
  }

  reset(): void {
    this.hasUserInteracted = false;
    this.fit(true);
  }

  zoomBy(factor: number): void {
    this.hasUserInteracted = true;
    const target = Phaser.Math.Clamp(this.camera.zoom * factor, this.minZoom, this.maxZoom);
    this.camera.zoomTo(target, 180, Phaser.Math.Easing.Sine.Out);
  }

  /**
   * Pans the camera towards a world point when it is near the edge of the
   * viewport. Keyboard selection uses this so the focused tile stays visible
   * without yanking the camera on every key press.
   */
  focusWorldPoint(x: number, y: number, reducedMotion = false): void {
    const camera = this.camera;
    const viewWidth = camera.width / camera.zoom;
    const viewHeight = camera.height / camera.zoom;
    const marginX = viewWidth * 0.22;
    const marginY = viewHeight * 0.22;
    // Phaser derives midPoint as scroll + half the *screen* size (zoom is
    // applied when the world view is built), so mirror that here.
    const midX = camera.scrollX + camera.width / 2;
    const midY = camera.scrollY + camera.height / 2;

    const nearEdge =
      x < midX - viewWidth / 2 + marginX ||
      x > midX + viewWidth / 2 - marginX ||
      y < midY - viewHeight / 2 + marginY ||
      y > midY + viewHeight / 2 - marginY;

    if (!nearEdge) return;

    this.hasUserInteracted = true;
    if (reducedMotion) {
      camera.centerOn(x, y);
      this.clampScroll();
      return;
    }
    camera.pan(x, y, 200, Phaser.Math.Easing.Sine.InOut, false, (_camera, progress) => {
      if (progress === 1) this.clampScroll();
    });
  }

  private fit(animate: boolean): void {
    const viewWidth = this.camera.width;
    const viewHeight = this.camera.height;
    const padding = 48;
    const usableWidth = Math.max(120, viewWidth - padding * 2);
    const usableHeight = Math.max(120, viewHeight - padding * 2);
    this.fitZoom = Math.min(
      usableWidth / this.bounds.width,
      usableHeight / this.bounds.height,
    );
    this.computeZoomLimits();

    const zoom = Phaser.Math.Clamp(this.fitZoom, this.minZoom, this.maxZoom);
    if (animate) {
      this.camera.zoomTo(zoom, 240, Phaser.Math.Easing.Sine.InOut);
      this.camera.pan(
        this.bounds.centerX,
        this.bounds.centerY,
        240,
        Phaser.Math.Easing.Sine.InOut,
        false,
        (_camera, progress) => {
          if (progress === 1) this.clampScroll();
        },
      );
    } else {
      this.camera.setZoom(zoom);
      this.camera.centerOn(this.bounds.centerX, this.bounds.centerY);
      this.clampScroll();
    }
  }

  private computeZoomLimits(): void {
    const viewWidth = this.camera.width;
    const viewHeight = this.camera.height;
    this.fitZoom = Math.min(
      (viewWidth - 96) / this.bounds.width,
      (viewHeight - 96) / this.bounds.height,
    );
    this.minZoom = Math.max(0.16, this.fitZoom * 0.72);
    this.maxZoom = Math.max(1.8, Math.min(2.8, this.fitZoom * 7));
  }

  private zoomAtPointer(screenX: number, screenY: number, factor: number): void {
    const before = this.camera.getWorldPoint(screenX, screenY);
    const nextZoom = Phaser.Math.Clamp(this.camera.zoom * factor, this.minZoom, this.maxZoom);
    this.camera.setZoom(nextZoom);
    const after = this.camera.getWorldPoint(screenX, screenY);
    this.camera.scrollX += before.x - after.x;
    this.camera.scrollY += before.y - after.y;
    this.clampScroll();
  }

  private handlePinch(): void {
    const points = [...this.activePointers.values()];
    const first = points[0];
    const second = points[1];
    if (!first || !second) return;

    const distance = Math.hypot(second.x - first.x, second.y - first.y);
    if (this.pinchStartDistance === null) {
      this.pinchStartDistance = distance;
      this.pinchStartZoom = this.camera.zoom;
      return;
    }

    const midX = (first.x + second.x) / 2;
    const midY = (first.y + second.y) / 2;
    const before = this.camera.getWorldPoint(midX, midY);
    const factor = distance / Math.max(1, this.pinchStartDistance);
    this.camera.setZoom(
      Phaser.Math.Clamp(this.pinchStartZoom * factor, this.minZoom, this.maxZoom),
    );
    const after = this.camera.getWorldPoint(midX, midY);
    this.camera.scrollX += before.x - after.x;
    this.camera.scrollY += before.y - after.y;
    this.clampScroll();
    this.hasUserInteracted = true;
  }

  private clampScroll(): void {
    const camera = this.camera;
    // Phaser's scrollX/scrollY track the camera mid-point, not the top-left of
    // the zoomed world view, so clamp the mid-point and convert back.
    const viewWidth = camera.width / camera.zoom;
    const viewHeight = camera.height / camera.zoom;
    const currentMidX = camera.scrollX + camera.width / 2;
    const currentMidY = camera.scrollY + camera.height / 2;

    const midX =
      viewWidth >= this.bounds.width
        ? this.bounds.centerX
        : Phaser.Math.Clamp(
            currentMidX,
            this.bounds.left + viewWidth / 2,
            this.bounds.right - viewWidth / 2,
          );
    const midY =
      viewHeight >= this.bounds.height
        ? this.bounds.centerY
        : Phaser.Math.Clamp(
            currentMidY,
            this.bounds.top + viewHeight / 2,
            this.bounds.bottom - viewHeight / 2,
          );

    camera.scrollX = midX - camera.width / 2;
    camera.scrollY = midY - camera.height / 2;
  }
}

