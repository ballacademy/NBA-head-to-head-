import { composerBaClearance } from "../instagramComposer/composerBaMark";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";
import {
  gridCellCount,
  type GridDraft,
} from "./gridState";

export { GRAPHIC_HEIGHT, GRAPHIC_WIDTH, STORY_DESIGN_HEIGHT };

export const GRID_PAD = 28;
export const GRID_GAP = 12;
export const GRID_BRAND_H = 32;
export const GRID_TITLE_H = 176;
export const GRID_KICKER_H = 36;
export const GRID_TITLE_ONLY_H = 150;
export const GRID_TITLE_PLATE_H = 96;

export interface GridHeaderStack {
  brand: GridRect | null;
  kicker: GridRect | null;
  title: GridRect | null;
  headerH: number;
}

export interface GridPlacement {
  index: number;
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
}

export interface GridRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const gridBoardHeight = (story: boolean, square: boolean) => {
  if (square) {
    return GRAPHIC_WIDTH;
  }
  if (story) {
    return STORY_DESIGN_HEIGHT;
  }
  return GRAPHIC_HEIGHT;
};

export const gridHeaderStack = (
  draft: Pick<GridDraft, "showTitle" | "showKicker" | "showBrand">,
): GridHeaderStack => {
  const x = composerBaClearance();
  const w = GRAPHIC_WIDTH - x * 2;
  let y = GRID_PAD / 2;
  const brand =
    draft.showBrand !== false
      ? { x, y, w, h: GRID_BRAND_H }
      : null;
  if (brand) {
    y += GRID_BRAND_H + 6;
  }
  const kicker = draft.showKicker ? { x, y, w, h: 22 } : null;
  if (kicker) {
    y += 28;
  }
  const title = draft.showTitle
    ? { x, y, w, h: GRID_TITLE_PLATE_H }
    : null;
  const headerH = title
    ? title.y + title.h + 8
    : Math.max(GRID_PAD, y + 4);
  return { brand, kicker, title, headerH };
};

export const gridHeaderHeight = (
  draft: Pick<GridDraft, "showTitle" | "showKicker" | "showBrand">,
) => gridHeaderStack(draft).headerH;

export const gridPlacements = (draft: Pick<GridDraft, "cols" | "columnRows">): GridPlacement[] => {
  const cols = Math.max(1, draft.cols);
  const columnRows = draft.columnRows.slice(0, cols);
  const rows = Math.max(1, ...columnRows);
  const uniform = columnRows.every((count) => count === rows);
  if (uniform) {
    const out: GridPlacement[] = [];
    let index = 0;
    for (let row = 1; row <= rows; row += 1) {
      for (let col = 1; col <= cols; col += 1) {
        out.push({ index, col, row, colSpan: 1, rowSpan: 1 });
        index += 1;
      }
    }
    return out;
  }
  const out: GridPlacement[] = [];
  let index = 0;
  for (let col = 1; col <= cols; col += 1) {
    const count = columnRows[col - 1] ?? rows;
    if (count <= 1) {
      out.push({ index, col, row: 1, colSpan: 1, rowSpan: rows });
      index += 1;
      continue;
    }
    let start = 1;
    for (let cell = 0; cell < count; cell += 1) {
      const remainingRows = rows - start + 1;
      const remainingCells = count - cell;
      const span = Math.max(1, Math.floor(remainingRows / remainingCells));
      out.push({ index, col, row: start, colSpan: 1, rowSpan: span });
      index += 1;
      start += span;
    }
  }
  return out;
};

export const gridTemplate = (draft: Pick<GridDraft, "cols" | "columnRows">) => {
  const cols = Math.max(1, draft.cols);
  const rows = Math.max(1, ...draft.columnRows.slice(0, cols));
  return { cols, rows };
};

const squareGrid = (draft: Pick<GridDraft, "cols" | "columnRows" | "preset">) => {
  const { cols, rows } = gridTemplate(draft);
  return cols === rows && draft.columnRows.every((count) => count === rows);
};

export const gridInnerRect = (
  draft: Pick<
    GridDraft,
    "showTitle" | "showKicker" | "showBrand" | "cols" | "columnRows" | "preset"
  >,
  story = false,
  square = false,
): GridRect => {
  const height = gridBoardHeight(story, square);
  const header = gridHeaderHeight(draft);
  const x = GRID_PAD;
  const y = header;
  const w = GRAPHIC_WIDTH - GRID_PAD * 2;
  const h = height - header - GRID_PAD;
  if (!squareGrid(draft)) {
    return { x, y, w, h };
  }
  const { cols, rows } = gridTemplate(draft);
  const cell = Math.min(
    (w - GRID_GAP * (cols - 1)) / cols,
    (h - GRID_GAP * (rows - 1)) / rows,
  );
  const gridW = cell * cols + GRID_GAP * (cols - 1);
  const gridH = cell * rows + GRID_GAP * (rows - 1);
  return {
    x: x + (w - gridW) / 2,
    y: y + (h - gridH) / 2,
    w: gridW,
    h: gridH,
  };
};

export const gridCellRect = (
  draft: Pick<
    GridDraft,
    "showTitle" | "showKicker" | "showBrand" | "cols" | "columnRows" | "preset"
  >,
  placement: GridPlacement,
  story = false,
  square = false,
): GridRect => {
  const inner = gridInnerRect(draft, story, square);
  const { cols, rows } = gridTemplate(draft);
  const colW = (inner.w - GRID_GAP * (cols - 1)) / cols;
  const rowH = (inner.h - GRID_GAP * (rows - 1)) / rows;
  const x = inner.x + (placement.col - 1) * (colW + GRID_GAP);
  const y = inner.y + (placement.row - 1) * (rowH + GRID_GAP);
  const w = colW * placement.colSpan + GRID_GAP * (placement.colSpan - 1);
  const h = rowH * placement.rowSpan + GRID_GAP * (placement.rowSpan - 1);
  return { x, y, w, h };
};

export const gridUsedCount = (draft: GridDraft) =>
  Math.min(draft.cells.length, gridCellCount(draft.columnRows));
