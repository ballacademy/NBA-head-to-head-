import { composerBaClearance } from "../instagramComposer/composerBaMark";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";

export const MR_PAD_X = 40;
export const MR_PAD_BOTTOM = 40;
export const MR_GAP = 8;
export const MR_RADIUS = 3;
export const MR_TITLE_CLEAR = composerBaClearance();
export const MR_KICKER_SIZE = 18;
export const MR_TITLE_SIZE = 62;
/** Same size as the rest of the title — no gold novelty middle. */
export const MR_MVP_SIZE = MR_TITLE_SIZE;
export const MR_DATE_SIZE = 15;
export const MR_DATE_H = 20;
/** Title sits beside the left BA. */
export const MR_TITLE_Y = 38;
export const MR_TITLE_H = 66;
/** Tight band between title and the small-caps date line. */
export const MR_TITLE_DATE_GAP = 4;
/** Tight band between the date line and row 1 — leftover fattens the bars. */
export const MR_DATE_STACK_GAP = 12;
export const MR_HEADER =
  MR_TITLE_Y + MR_TITLE_H + MR_TITLE_DATE_GAP + MR_DATE_H + MR_DATE_STACK_GAP;
export const MR_RANK_LEAD = 0.5;
export const MR_RANK_SIZE = 0.4;
export const MR_FIRST_SIZE = 0.11;
export const MR_LAST_SIZE = 0.22;
export const MR_LOGO = 0.26;
export const MR_PHOTO = 1;
/** Grow the face left toward the name; leftover color holds the rank. */
export const MR_PHOTO_MAX_W = 0.42;
export const MR_PHOTO_MAX_H = 1.32;
export const MR_RANK_GOLD = "#F5C542";
export const MR_INK = "#FFFFFF";
export const MR_INK_SOFT = "rgba(255,255,255,0.88)";
export const MR_INK_DARK = "#0B1C3A";
export const MR_INK_DARK_SOFT = "rgba(11,28,58,0.78)";
export const MR_FIELD = "#0A0A0D";
export const MR_FIELD_LIFT = "#111115";
export const MR_GRID_INK = "rgba(255,255,255,0.016)";
export const MR_LIGHT_PLATE = 0.48;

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
  const gap = n >= 8 ? 6 : n >= 6 ? 7 : MR_GAP;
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
      x: MR_TITLE_CLEAR,
      y: dateY,
      w: titleW,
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

export const mvpRaceRankSize = (rowH: number, rank: number) =>
  rowH * (rank === 1 ? MR_RANK_LEAD : MR_RANK_SIZE);

export const mvpRaceRowParts = (row: MrRect, rank = 1) => {
  const pad = Math.max(10, row.h * 0.07);
  const photoH = row.h * MR_PHOTO;
  const photoW = Math.min(row.w * MR_PHOTO_MAX_W, row.h * MR_PHOTO_MAX_H);
  const photo = {
    x: row.x + row.w - photoW,
    y: row.y + row.h - photoH,
    w: photoW,
    h: photoH,
  };
  const logoSize = row.h * MR_LOGO;
  const rankH = mvpRaceRankSize(row.h, rank);
  const rankW = Math.max(logoSize * 1.15, rankH * 0.62);
  const leftW = Math.max(logoSize, rankW);
  const logo = {
    x: row.x + pad,
    y: row.y + pad * 0.55,
    w: logoSize,
    h: logoSize,
  };
  const rankBox = {
    x: row.x + pad,
    y: Math.min(
      logo.y + logo.h + pad * 0.08,
      row.y + row.h - rankH - pad * 0.2,
    ),
    w: leftW,
    h: rankH,
  };
  const copyX = row.x + pad + leftW + pad * 0.45;
  const copyW = Math.max(72, photo.x - copyX - pad * 0.4);
  const copyH = row.h * 0.7;
  const copy = {
    x: copyX,
    y: row.y + (row.h - copyH) / 2,
    w: copyW,
    h: copyH,
  };
  return { logo, copy, photo, rank: rankBox };
};
