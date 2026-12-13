import { composerBaClearance } from "../instagramComposer/composerBaMark";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";

export const MR_PAD_X = 40;
export const MR_PAD_BOTTOM = 40;
export const MR_GAP = 24;
export const MR_RADIUS = 16;
export const MR_TITLE_CLEAR = composerBaClearance();
export const MR_KICKER_SIZE = 18;
export const MR_TITLE_SIZE = 56;
export const MR_MVP_SIZE = 80;
export const MR_DATE_SIZE = 20;
export const MR_DATE_H = 36;
/** Title sits beside the left BA, just under the empty kicker slot. */
export const MR_TITLE_Y = 48;
/** Hug the 80px gold MVP line so the date pill can sit close underneath. */
export const MR_TITLE_H = 84;
/** Short band between title glyphs and the date pill. */
export const MR_TITLE_DATE_GAP = 12;
/** Short band between the date pill and row 1 — leftover grows the bars. */
export const MR_DATE_STACK_GAP = 16;
export const MR_HEADER =
  MR_TITLE_Y + MR_TITLE_H + MR_TITLE_DATE_GAP + MR_DATE_H + MR_DATE_STACK_GAP;
export const MR_RANK_SIZE = 0.18;
export const MR_FIRST_SIZE = 0.11;
export const MR_LAST_SIZE = 0.22;
export const MR_LOGO = 0.4;
export const MR_PHOTO = 1;
export const MR_RANK_GOLD = "#F5C542";
export const MR_INK = "#FFFFFF";
export const MR_INK_SOFT = "rgba(255,255,255,0.88)";
export const MR_FIELD = "#0A0A0D";
export const MR_FIELD_LIFT = "#111115";

export interface MrRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MrBoardLayout {
  header: MrRect;
  title: MrRect;
  date: MrRect;
  rows: MrRect;
  rowH: number;
  gap: number;
  padX: number;
  radius: number;
}

export const mvpRaceBoardHeight = (story = false, square = false) => {
  if (story) {
    return STORY_DESIGN_HEIGHT;
  }
  if (square) {
    return GRAPHIC_WIDTH;
  }
  return GRAPHIC_HEIGHT;
};

export const mvpRaceLayout = (
  rowCount: number,
  boardH = GRAPHIC_HEIGHT,
): MrBoardLayout => {
  const n = Math.max(1, rowCount);
  const headerH = MR_HEADER;
  const gap = n >= 8 ? 12 : n >= 6 ? 16 : MR_GAP;
  const bodyH = Math.max(0, boardH - headerH - MR_PAD_BOTTOM);
  const rowH = n > 0 ? (bodyH - gap * (n - 1)) / n : 0;
  const titleW = GRAPHIC_WIDTH - MR_TITLE_CLEAR * 2;
  const dateY = MR_TITLE_Y + MR_TITLE_H + MR_TITLE_DATE_GAP;
  return {
    header: { x: 0, y: 0, w: GRAPHIC_WIDTH, h: headerH },
    title: {
      x: MR_TITLE_CLEAR,
      y: MR_TITLE_Y,
      w: titleW,
      h: MR_TITLE_H,
    },
    date: {
      x: GRAPHIC_WIDTH * 0.28,
      y: dateY,
      w: GRAPHIC_WIDTH * 0.44,
      h: MR_DATE_H,
    },
    rows: {
      x: MR_PAD_X,
      y: headerH,
      w: GRAPHIC_WIDTH - MR_PAD_X * 2,
      h: bodyH,
    },
    rowH,
    gap,
    padX: MR_PAD_X,
    radius: MR_RADIUS,
  };
};

export const mvpRaceRowRect = (
  layout: MrBoardLayout,
  index: number,
): MrRect => ({
  x: layout.rows.x,
  y: layout.rows.y + index * (layout.rowH + layout.gap),
  w: layout.rows.w,
  h: layout.rowH,
});

export const mvpRaceRowParts = (row: MrRect) => {
  const pad = row.h * 0.1;
  const logoSize = row.h * MR_LOGO;
  const logo = {
    x: row.x + pad,
    y: row.y + (row.h - logoSize) / 2 - row.h * 0.06,
    w: logoSize,
    h: logoSize,
  };
  const rankH = Math.min(36, row.h * MR_RANK_SIZE);
  const rank = {
    x: logo.x,
    y: logo.y + logo.h + row.h * 0.02,
    w: logo.w,
    h: rankH,
  };
  const photoH = row.h * MR_PHOTO;
  const photoW = row.h * 0.9;
  const photo = {
    x: row.x + row.w - photoW,
    y: row.y + row.h - photoH,
    w: photoW,
    h: photoH,
  };
  const copyX = logo.x + logo.w + pad * 0.85;
  const copyW = Math.max(72, photo.x - copyX - pad * 0.35);
  const copyH = row.h * 0.62;
  const copy = {
    x: copyX,
    y: row.y + (row.h - copyH) / 2,
    w: copyW,
    h: copyH,
  };
  return { logo, copy, photo, rank };
};
