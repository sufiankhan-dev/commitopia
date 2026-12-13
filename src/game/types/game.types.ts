import type { ContributionCalendar } from "@/types/contributions";

export type BuildingKind =
  | "park"
  | "house"
  | "residential"
  | "shop"
  | "office"
  | "skyscraper";

export interface TileDecoration {
  texture: string;
  /** Pixel offsets relative to the tile centre. */
  offsetX: number;
  offsetY: number;
  scale: number;
}

export interface CityTile {
  date: string;
  contributionCount: number;
  weekday: number;
  column: number;
  row: number;
  buildingType: BuildingKind;
  buildingVariant: number;
  buildingTexture: string;
  groundTexture: string;
  xp: number;
  isFuture: boolean;
  /** Highest-activity day in the city receives a unique landmark sprite. */
  isLandmark: boolean;
  decorations: TileDecoration[];
}

export interface GeneratedCity {
  seed: string;
  username: string;
  width: number;
  height: number;
  tiles: CityTile[];
  /** Flat lookup used by the interaction system. */
  tilesByKey: Record<string, CityTile>;
  landmarkDate: string | null;
  totalTileXp: number;
  maxContributionCount: number;
}

export interface SelectedTile {
  date: string;
  contributionCount: number;
  weekday: number;
  buildingType: BuildingKind;
  buildingLabel: string;
  xp: number;
  isFuture: boolean;
  isLandmark: boolean;
}

export interface CityGameOptions {
  parent: HTMLElement;
  calendar: ContributionCalendar;
  username: string;
  readOnly: boolean;
  onTileSelected?: (tile: SelectedTile) => void;
  onReady?: () => void;
  onError?: (message: string) => void;
}

/** Imperative API exposed to React through a ref. */
export interface CityGameController {
  resetView: () => void;
  zoomBy: (factor: number) => void;
  /** Move the selection by grid units; the camera follows the new tile. */
  moveSelection: (deltaColumn: number, deltaRow: number) => void;
  capture: () => Promise<HTMLImageElement>;
  destroy: () => void;
}

export interface GameBootPayload {
  city: GeneratedCity;
  calendar: ContributionCalendar;
  readOnly: boolean;
}
