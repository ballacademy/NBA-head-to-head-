import { swapItems } from "../instagramComposer/composerSlotSwap";
import { carriedPlayerIds } from "../instagramComposer/composerCarry";
import type { LastGameStats } from "../playerOfTheDayComposer/lastGame";
import type { NightStandout } from "../playerOfTheDayComposer/nightStandouts";
import {
  DEFAULT_CUSTOM_PAN,
  DEFAULT_HEADSHOT_PAN,
  type PhotoPan,
} from "../playerOfTheDayComposer/playerOfTheDayState";
import { getPlayer } from "../tierListComposer/nbaActivePlayers";

export const GRID_COL_MIN = 1;
export const GRID_COL_MAX = 4;
export const GRID_ROW_MIN = 1;
export const GRID_ROW_MAX = 4;
export const GRID_CELL_MAX = 12;
export const GRID_TITLE_MAX = 72;
export const GRID_KICKER_MAX = 48;
export const GRID_BRAND_MAX = 24;
export const GRID_NAME_MAX = 48;
export const GRID_LINE_MAX = 4;
export const GRID_LINE_LEN = 42;
export const GRID_STAT_MAX = 12;
export const GRID_BRAND_DEFAULT = "BALLACADEMY";

export const GRID_STAT_KEYS = [
  "pts",
  "reb",
  "ast",
  "stl",
  "blk",
  "min",
] as const;

export type GridStatKey = (typeof GRID_STAT_KEYS)[number];

export const GRID_STAT_LABEL: Record<GridStatKey, string> = {
  pts: "PTS",
  reb: "REB",
  ast: "AST",
  stl: "STL",
  blk: "BLK",
  min: "MIN",
};

export const GRID_PRESETS = [
  "2x2",
  "3x3",
  "2x3",
  "3x2",
  "1x3",
  "3x1",
  "1+3",
  "3+1",
  "custom",
] as const;

export type GridPreset = (typeof GRID_PRESETS)[number];

export const GRID_PRESET_LABEL: Record<GridPreset, string> = {
  "2x2": "2×2",
  "3x3": "3×3",
  "2x3": "2×3",
  "3x2": "3×2",
  "1x3": "1×3",
  "3x1": "3×1",
  "1+3": "1 + 3",
  "3+1": "3 + 1",
  custom: "Custom",
};

export const GRID_PRESET_SHAPE: Record<
  Exclude<GridPreset, "custom">,
  { cols: number; columnRows: number[] }
> = {
  "2x2": { cols: 2, columnRows: [2, 2] },
  "3x3": { cols: 3, columnRows: [3, 3, 3] },
  "2x3": { cols: 3, columnRows: [2, 2, 2] },
  "3x2": { cols: 2, columnRows: [3, 3] },
  "1x3": { cols: 3, columnRows: [1, 1, 1] },
  "3x1": { cols: 1, columnRows: [3] },
  "1+3": { cols: 2, columnRows: [1, 3] },
  "3+1": { cols: 2, columnRows: [3, 1] },
};

export type GridKind = "quad" | "scratch";

export interface GridCell {
  playerId: string | null;
  photoSrc: string | null;
  customPhoto: boolean;
  pan: PhotoPan;
  nameLabel: string;
  lines: string[];
  rankLabel: string;
  statValue: string;
  statLabel: string;
}

export interface GridDraft {
  title: string;
  showTitle: boolean;
  brand: string;
  showBrand: boolean;
  kicker: string;
  showKicker: boolean;
  preset: GridPreset;
  cols: number;
  columnRows: number[];
  cells: GridCell[];
  showNames: boolean;
  showLogos: boolean;
  showTeamColor: boolean;
  showStats: boolean;
  showRanks: boolean;
  showBa: boolean;
  statKey: GridStatKey;
}

export const QUAD_STORAGE_KEY = "ddgm:quad-composer";
export const QUAD_SAVES_KEY = "ddgm:quad-composer:saves";
export const SCRATCH_STORAGE_KEY = "ddgm:scratch-composer";
export const SCRATCH_SAVES_KEY = "ddgm:scratch-composer:saves";
export const QUAD_LOOK_KEY = "ddgm:quad-composer-look";
export const SCRATCH_LOOK_KEY = "ddgm:scratch-composer-look";

export const DEFAULT_QUAD_TITLE = "FOUR PACK";
export const DEFAULT_SCRATCH_TITLE = "FROM SCRATCH";

export const clampGridCount = (value: unknown, min: number, max: number) => {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) {
    return min;
  }
  return Math.min(max, Math.max(min, Math.round(n)));
};

export const parseGridPreset = (value: unknown): GridPreset =>
  GRID_PRESETS.includes(value as GridPreset) ? (value as GridPreset) : "2x2";

export const parseGridStatKey = (value: unknown): GridStatKey =>
  GRID_STAT_KEYS.includes(value as GridStatKey) ? (value as GridStatKey) : "pts";

export const parseGridPan = (value: unknown, custom: boolean): PhotoPan => {
  const fallback = custom ? DEFAULT_CUSTOM_PAN : DEFAULT_HEADSHOT_PAN;
  if (!value || typeof value !== "object") {
    return { ...fallback };
  }
  const raw = value as Partial<PhotoPan>;
  const x = Number(raw.x);
  const y = Number(raw.y);
  const zoom = Number(raw.zoom);
  const rotate = Number(raw.rotate);
  return {
    x: Number.isFinite(x) ? x : fallback.x,
    y: Number.isFinite(y) ? y : fallback.y,
    zoom: Number.isFinite(zoom) ? zoom : fallback.zoom,
    rotate: Number.isFinite(rotate) ? rotate : fallback.rotate,
  };
};

export const parseGridLines = (value: unknown): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((line) => String(line ?? "").slice(0, GRID_LINE_LEN))
    .filter((line) => line.trim())
    .slice(0, GRID_LINE_MAX);
};

export const emptyGridCell = (): GridCell => ({
  playerId: null,
  photoSrc: null,
  customPhoto: false,
  pan: { ...DEFAULT_HEADSHOT_PAN },
  nameLabel: "",
  lines: [],
  rankLabel: "",
  statValue: "",
  statLabel: "",
});

export const gridCellCount = (columnRows: readonly number[]) =>
  columnRows.reduce((sum, rows) => sum + rows, 0);

export const normalizeColumnRows = (
  cols: number,
  columnRows: unknown,
): number[] => {
  const count = clampGridCount(cols, GRID_COL_MIN, GRID_COL_MAX);
  const raw = Array.isArray(columnRows) ? columnRows : [];
  const next = Array.from({ length: count }, (_, index) =>
    clampGridCount(raw[index], GRID_ROW_MIN, GRID_ROW_MAX),
  );
  const total = gridCellCount(next);
  if (total <= GRID_CELL_MAX) {
    return next;
  }
  const scaled = next.slice();
  while (gridCellCount(scaled) > GRID_CELL_MAX) {
    const tallest = scaled.reduce(
      (best, rows, index) => (rows >= scaled[best]! ? index : best),
      0,
    );
    if (scaled[tallest]! <= GRID_ROW_MIN) {
      break;
    }
    scaled[tallest] -= 1;
  }
  return scaled;
};

export const presetForShape = (
  cols: number,
  columnRows: readonly number[],
): GridPreset => {
  const key = columnRows.join(",");
  for (const preset of GRID_PRESETS) {
    if (preset === "custom") {
      continue;
    }
    const shape = GRID_PRESET_SHAPE[preset];
    if (shape.cols === cols && shape.columnRows.join(",") === key) {
      return preset;
    }
  }
  return "custom";
};

export const applyGridPreset = (
  draft: GridDraft,
  preset: GridPreset,
): GridDraft => {
  if (preset === "custom") {
    return { ...draft, preset: "custom" };
  }
  const shape = GRID_PRESET_SHAPE[preset];
  return resizeGridDraft(draft, shape.cols, shape.columnRows, preset);
};

export const resizeGridDraft = (
  draft: GridDraft,
  cols: number,
  columnRows: readonly number[],
  preset?: GridPreset,
): GridDraft => {
  const nextCols = clampGridCount(cols, GRID_COL_MIN, GRID_COL_MAX);
  const nextRows = normalizeColumnRows(nextCols, columnRows);
  const count = Math.min(GRID_CELL_MAX, gridCellCount(nextRows));
  const cells = Array.from({ length: count }, (_, index) => {
    const existing = draft.cells[index];
    return existing ? { ...existing, pan: { ...existing.pan } } : emptyGridCell();
  });
  return {
    ...draft,
    cols: nextCols,
    columnRows: nextRows,
    cells,
    preset: preset ?? presetForShape(nextCols, nextRows),
  };
};

export const defaultGridDraft = (kind: GridKind): GridDraft => {
  const shape = GRID_PRESET_SHAPE["2x2"];
  return {
    title: kind === "quad" ? DEFAULT_QUAD_TITLE : DEFAULT_SCRATCH_TITLE,
    showTitle: true,
    brand: GRID_BRAND_DEFAULT,
    showBrand: true,
    kicker: "",
    showKicker: false,
    preset: "2x2",
    cols: shape.cols,
    columnRows: [...shape.columnRows],
    cells: Array.from({ length: gridCellCount(shape.columnRows) }, emptyGridCell),
    showNames: true,
    showLogos: true,
    showTeamColor: true,
    showStats: kind === "quad",
    showRanks: false,
    showBa: true,
    statKey: "pts",
  };
};

const isGridCell = (value: unknown): value is GridCell => {
  if (!value || typeof value !== "object") {
    return false;
  }
  const raw = value as Partial<GridCell>;
  return (
    (raw.playerId === null || typeof raw.playerId === "string") &&
    (raw.photoSrc === null || typeof raw.photoSrc === "string")
  );
};

export const isGridDraft = (value: unknown): value is GridDraft => {
  if (!value || typeof value !== "object") {
    return false;
  }
  const raw = value as Partial<GridDraft>;
  return typeof raw.title === "string" && Array.isArray(raw.cells);
};

export const normalizeGridDraft = (
  value: Partial<GridDraft>,
  kind: GridKind,
): GridDraft => {
  const blank = defaultGridDraft(kind);
  const preset = parseGridPreset(value.preset);
  const shape =
    kind === "quad"
      ? GRID_PRESET_SHAPE["2x2"]
      : preset === "custom"
        ? {
            cols: clampGridCount(value.cols, GRID_COL_MIN, GRID_COL_MAX),
            columnRows: normalizeColumnRows(value.cols ?? blank.cols, value.columnRows),
          }
        : GRID_PRESET_SHAPE[preset];
  const columnRows = normalizeColumnRows(shape.cols, shape.columnRows);
  const count = gridCellCount(columnRows);
  const cells = Array.from({ length: count }, (_, index) => {
    const raw = value.cells?.[index];
    if (!isGridCell(raw)) {
      return emptyGridCell();
    }
    const custom = raw.customPhoto === true;
    return {
      playerId: raw.playerId ? String(raw.playerId) : null,
      photoSrc: raw.photoSrc ? String(raw.photoSrc) : null,
      customPhoto: custom,
      pan: parseGridPan(raw.pan, custom),
      nameLabel: String(raw.nameLabel ?? "").slice(0, GRID_NAME_MAX),
      lines: parseGridLines(raw.lines),
      rankLabel: String(raw.rankLabel ?? "").slice(0, 8),
      statValue: String(raw.statValue ?? "").slice(0, GRID_STAT_MAX),
      statLabel: String(raw.statLabel ?? "").slice(0, 8),
    };
  });
  return {
    title: String(value.title ?? blank.title).slice(0, GRID_TITLE_MAX),
    showTitle: value.showTitle !== false,
    brand: String(value.brand ?? blank.brand).slice(0, GRID_BRAND_MAX),
    showBrand: value.showBrand !== false,
    kicker: String(value.kicker ?? "").slice(0, GRID_KICKER_MAX),
    showKicker: value.showKicker === true,
    preset: kind === "quad" ? "2x2" : presetForShape(shape.cols, columnRows),
    cols: shape.cols,
    columnRows,
    cells,
    showNames: value.showNames !== false,
    showLogos: value.showLogos !== false,
    showTeamColor: value.showTeamColor !== false,
    showStats: value.showStats === true || (kind === "quad" && value.showStats !== false),
    showRanks: value.showRanks === true,
    showBa: value.showBa !== false,
    statKey: parseGridStatKey(value.statKey),
  };
};

export const fillGridCellFromPlayer = (
  cell: GridCell,
  playerId: string,
  keepCustomPhoto = false,
  statValue = cell.statValue,
): GridCell => {
  const player = getPlayer(playerId);
  if (!player) {
    return cell;
  }
  const keep = keepCustomPhoto && cell.customPhoto && cell.photoSrc;
  return {
    ...cell,
    playerId,
    photoSrc: keep ? cell.photoSrc : player.headshotUrl,
    customPhoto: Boolean(keep),
    pan: keep ? { ...cell.pan } : { ...DEFAULT_HEADSHOT_PAN },
    nameLabel: "",
    statValue: String(statValue).slice(0, GRID_STAT_MAX),
  };
};

export const setGridPhoto = (cell: GridCell, dataUrl: string): GridCell => ({
  ...cell,
  photoSrc: dataUrl,
  customPhoto: true,
  pan: { ...DEFAULT_CUSTOM_PAN },
});

export const clearGridCell = (cell: GridCell): GridCell => {
  if (cell.customPhoto && cell.photoSrc) {
    return {
      ...emptyGridCell(),
      photoSrc: cell.photoSrc,
      customPhoto: true,
      pan: { ...cell.pan },
    };
  }
  return emptyGridCell();
};

export const swapGridCells = (draft: GridDraft, from: number, to: number): GridDraft => ({
  ...draft,
  cells: swapItems(draft.cells, from, to),
});

export const patchGridCell = (
  draft: GridDraft,
  index: number,
  patch: Partial<GridCell>,
): GridDraft => ({
  ...draft,
  cells: draft.cells.map((cell, cellIndex) =>
    cellIndex === index ? { ...cell, ...patch } : cell,
  ),
});

export const landCarriedGridPlayers = (draft: GridDraft): GridDraft => {
  const ids = carriedPlayerIds();
  if (!ids.length) {
    return draft;
  }
  const used = new Set(
    draft.cells.map((cell) => cell.playerId).filter((id): id is string => Boolean(id)),
  );
  let cursor = 0;
  const cells = draft.cells.map((cell) => {
    if (cell.playerId) {
      return cell;
    }
    while (cursor < ids.length && used.has(ids[cursor]!)) {
      cursor += 1;
    }
    const id = ids[cursor];
    if (!id) {
      return cell;
    }
    used.add(id);
    cursor += 1;
    return fillGridCellFromPlayer(cell, id);
  });
  return { ...draft, cells };
};

export const gridHasCustomPhoto = (draft: GridDraft) =>
  draft.cells.some((cell) => cell.customPhoto && cell.photoSrc);

export const gridCaptionNames = (draft: GridDraft) =>
  draft.cells
    .map((cell) => {
      if (cell.nameLabel.trim()) {
        return cell.nameLabel.trim();
      }
      return cell.playerId ? getPlayer(cell.playerId)?.name ?? "" : "";
    })
    .filter((name): name is string => Boolean(name));

export const statFromStandout = (
  row: NightStandout,
  key: GridStatKey,
): string => {
  const stats = row.game?.stats as LastGameStats | undefined;
  const value = stats?.[key];
  if (typeof value === "string" && value.trim()) {
    return value.slice(0, GRID_STAT_MAX);
  }
  if (key === "pts" && Number.isFinite(row.score)) {
    return String(Math.round(row.score));
  }
  return "";
};

export const fillGridFromStandouts = (
  draft: GridDraft,
  standouts: NightStandout[],
): GridDraft => {
  let cursor = 0;
  const used = new Set(
    draft.cells
      .map((cell) => cell.playerId)
      .filter((id): id is string => Boolean(id)),
  );
  const cells = draft.cells.map((cell) => {
    if ((cell.customPhoto && cell.photoSrc) || cell.playerId) {
      return cell;
    }
    while (cursor < standouts.length && used.has(standouts[cursor]!.athleteId)) {
      cursor += 1;
    }
    const row = standouts[cursor];
    if (!row) {
      return cell;
    }
    used.add(row.athleteId);
    cursor += 1;
    return fillGridCellFromPlayer(
      cell,
      row.athleteId,
      false,
      statFromStandout(row, draft.statKey),
    );
  });
  return { ...draft, cells };
};
