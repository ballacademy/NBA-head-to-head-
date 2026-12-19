import {
  COMPOSER_BA_GAP,
  COMPOSER_BA_INSET,
  COMPOSER_BA_SIZE,
  composerBaClearance,
  composerBaRect,
  titlePlateClearOfBa,
} from "../instagramComposer/composerBaMark";
import { ET_LOGO_FIT } from "../everyTeamComposer/everyTeamLayout";
import {
  GRAPHIC_ASPECT,
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
} from "../standingsComposer/rankingState";

export { GRAPHIC_ASPECT, GRAPHIC_HEIGHT, GRAPHIC_WIDTH };

export const PYR_MIN_ROWS = 4;
export const PYR_MAX_ROWS = 6;
export const PYR_DEFAULT_ROWS = 4;
export const PYR_PAD_X = 28;
export const PYR_COL_GAP = 12;
/** Side inset floor when squares grow to fill height. */
export const PYR_MIN_PAD_X = 12;
/** Column air floor — rows stay a stack, not touching. */
export const PYR_MIN_COL_GAP = 10;
export const PYR_PAD_BOTTOM = 36;
/** Short intentional band between the title plate and row 1 — not leftover metal. */
export const PYR_STACK_TOP = 12;
/** Tight gap between rows. Leftover height grows the squares, not this gap. */
export const PYR_ROW_GAP = 16;
export const PYR_QUIET_FRAME = 4;
export const PYR_FIELD = "#0A0A0D";
export const PYR_FIELD_LIFT = "#111115";
/** 48px hairline grid — keep the editorial structure. */
export const PYR_FIELD_GRID = 48;
export const PYR_FIELD_GRID_INK = "rgba(255,255,255,0.035)";
/** Faint sports-graphic dots behind the stack. CSS tile + canvas arcs share these. */
export const PYR_FIELD_DOT = 12;
export const PYR_FIELD_DOT_R = 1.1;
export const PYR_FIELD_DOT_INK = "rgba(255,255,255,0.09)";
export const PYR_PLATE = "#12141A";
/** Empty/kyber nameplate — dark enough for white type, not a detached slab. */
export const PYR_NAME_BAR = "#12141A";
export const PYR_NAME_BAR_TOP = "rgba(18, 20, 26, 0.88)";
export const PYR_NAME_BAR_BOTTOM = "rgba(7, 7, 10, 0.94)";
export const PYR_NAME_HAIRLINE = "rgba(255, 255, 255, 0.12)";
export const PYR_BRAND_H = 36;
/** Contain-pad matching Every Team's logo fit so the full mark never clips. */
export const PYR_LOGO_INSET = 1 - ET_LOGO_FIT;
export const PYR_BRAND_SIZE = 26;
export const PYR_BRAND_TRACK = 0.18;
/** Air between the wordmark and the title plate when they stack tightly. */
export const PYR_BRAND_GAP = 12;
export const PYR_BA_SIZE = COMPOSER_BA_SIZE;
export const PYR_BA_INSET = COMPOSER_BA_INSET;
export const PYR_BA_GAP = COMPOSER_BA_GAP;
/** Wordmark shares the circled BA's top pad so the lockup sits at the top. */
export const PYR_BRAND_Y = PYR_BA_INSET;
/** Short band under BALLACADEMY. Plate sits beside the BA, not far below it. */
export const PYR_TITLE_Y = PYR_BRAND_Y + PYR_BRAND_H + PYR_BRAND_GAP;
/** Tighter plate around the 64px title so leftover height grows the squares. */
export const PYR_TITLE_H = 80;
export const PYR_TITLE_SIZE = 64;
export const PYR_TITLE_TRACK = 0.03;
export const PYR_HEADER_H = PYR_TITLE_Y + PYR_TITLE_H;
export const PYR_TITLE_SIDE = composerBaClearance(
  PYR_BA_SIZE,
  PYR_BA_INSET,
  PYR_BA_GAP,
);

export const pyramidTitlePlate = (boardW = GRAPHIC_WIDTH) => {
  const plate = titlePlateClearOfBa(boardW, {
    y: PYR_TITLE_Y,
    h: PYR_TITLE_H,
    size: PYR_BA_SIZE,
    inset: PYR_BA_INSET,
    gap: PYR_BA_GAP,
  });
  return { x: plate.x, y: plate.y, w: plate.w, h: plate.h };
};

export const pyramidBaRect = (boardW = GRAPHIC_WIDTH) =>
  composerBaRect(boardW, PYR_BA_SIZE, PYR_BA_INSET);
export const PYR_POP_RATIO = 0.34;
export const PYR_POP_GUTTER = 14;
/** Kyber cell fill — electric violet blade, not magenta studs. */
export const PYR_CELL_FILL = "#6a00e6";
/** Specular glints on the kyber plate — pale electric, not flat magenta. */
export const PYR_CELL_STUD = "#f0d6ff";
/** Tight silhouette rim on the popped-out head, design px. */
export const PYR_POP_RIM = 2.2;
/** Soft kyber glow around that rim, design px. */
export const PYR_POP_RIM_GLOW = 5.5;
/** Alpha above this counts as the head when gapping the top stroke. */
export const PYR_CUTOUT_ALPHA = 28;
/** Expand the gap so wispy hair still breaks the line. Design px. */
export const PYR_CUTOUT_DILATE = 7;
/** How far into the cell to union opaque columns (face, not shoulders). */
export const PYR_CUTOUT_BAND = 20;

/** First/last opaque columns in a 1D alpha row. `right` is exclusive. */
export const opaqueSpanFromAlphas = (
  columns: ArrayLike<number>,
  threshold = PYR_CUTOUT_ALPHA,
  dilate = 0,
): { left: number; right: number } | null => {
  let first = -1;
  let last = -1;
  for (let index = 0; index < columns.length; index += 1) {
    if (columns[index]! > threshold) {
      if (first < 0) {
        first = index;
      }
      last = index;
    }
  }
  if (first < 0) {
    return null;
  }
  return {
    left: Math.max(0, first - dilate),
    right: Math.min(columns.length, last + 1 + dilate),
  };
};

/** @deprecated Use pyramidSlotCount(rowCount). 4-row default. */
export const PYRAMID_ROWS = [1, 2, 3, 4] as const;
/** @deprecated Use pyramidSlotCount(rowCount). */
export const PYRAMID_SLOT_COUNT = 10;

export const clampPyramidRows = (value: number) =>
  Math.min(PYR_MAX_ROWS, Math.max(PYR_MIN_ROWS, Math.round(value)));

export const pyramidRowsFor = (rowCount: number) => {
  const n = clampPyramidRows(rowCount);
  return Array.from({ length: n }, (_, index) => index + 1);
};

export const pyramidSlotCount = (rowCount: number) => {
  const n = clampPyramidRows(rowCount);
  return (n * (n + 1)) / 2;
};

export interface PyramidMetrics {
  rows: number[];
  rowCount: number;
  slotCount: number;
  cell: number;
  cellW: number;
  cellH: number;
  pop: number;
  rowGap: number;
  colGap: number;
  originY: number;
  padTop: number;
  padX: number;
}

export const pyramidMetrics = (
  rowCount = PYR_DEFAULT_ROWS,
  boardH = GRAPHIC_HEIGHT,
): PyramidMetrics => {
  const rows = pyramidRowsFor(rowCount);
  const n = rows.length;
  const padTop = PYR_STACK_TOP;
  const originY = PYR_HEADER_H + padTop;
  const rowGap = n > 1 ? PYR_ROW_GAP : 0;
  const stackH = Math.max(0, boardH - originY - PYR_PAD_BOTTOM);
  const cellH = n > 0 ? (stackH - (n - 1) * rowGap) / n : 0;
  const widthFor = (cellW: number, colGap: number, padX: number) =>
    n * cellW + Math.max(0, n - 1) * colGap + 2 * padX;
  let colGap = PYR_COL_GAP;
  let padX = PYR_PAD_X;
  let cellW = cellH;
  if (widthFor(cellW, colGap, padX) > GRAPHIC_WIDTH) {
    colGap = PYR_MIN_COL_GAP;
    padX = PYR_MIN_PAD_X;
    cellW = cellH;
    if (widthFor(cellW, colGap, padX) > GRAPHIC_WIDTH) {
      cellW =
        (GRAPHIC_WIDTH - 2 * padX - Math.max(0, n - 1) * colGap) / n;
    }
  } else {
    padX = (GRAPHIC_WIDTH - (n * cellW + Math.max(0, n - 1) * colGap)) / 2;
  }
  return {
    rows,
    rowCount: n,
    slotCount: pyramidSlotCount(n),
    cell: cellW,
    cellW,
    cellH,
    pop: 0,
    rowGap,
    colGap,
    originY,
    padTop,
    padX,
  };
};

export const pyramidRowOf = (index: number, rowCount = PYR_DEFAULT_ROWS) => {
  const rows = pyramidRowsFor(rowCount);
  let cursor = 0;
  for (let row = 0; row < rows.length; row += 1) {
    const count = rows[row]!;
    if (index < cursor + count) {
      return { row, col: index - cursor, count };
    }
    cursor += count;
  }
  const last = rows.length - 1;
  return { row: last, col: 0, count: rows[last]! };
};

export const pyramidCellRect = (
  index: number,
  rowCount = PYR_DEFAULT_ROWS,
  boardH = GRAPHIC_HEIGHT,
) => {
  const metrics = pyramidMetrics(rowCount, boardH);
  const { row, col, count } = pyramidRowOf(index, rowCount);
  const totalW = count * metrics.cellW + (count - 1) * metrics.colGap;
  const x = (GRAPHIC_WIDTH - totalW) / 2 + col * (metrics.cellW + metrics.colGap);
  const y = metrics.originY + row * (metrics.cellH + metrics.rowGap);
  return {
    x,
    y,
    w: metrics.cellW,
    h: metrics.cellH,
    pop: metrics.pop,
    row,
    col,
  };
};

/** Largest cell used by the 4-row board — kept for tests that size the default. */
export const PYR_CELL = pyramidMetrics(PYR_DEFAULT_ROWS).cell;
export const PYR_GAP = pyramidMetrics(PYR_DEFAULT_ROWS).rowGap;
export const PYR_ROWS_Y = pyramidMetrics(PYR_DEFAULT_ROWS).originY;
