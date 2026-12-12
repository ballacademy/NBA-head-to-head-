import { composerBaClearance } from "../instagramComposer/composerBaMark";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";

export const MR_HEADER = 348;
export const MR_PAD_X = 36;
export const MR_PAD_BOTTOM = 32;
export const MR_GAP = 20;
export const MR_RADIUS = 22;
export const MR_TITLE_CLEAR = composerBaClearance();
export const MR_KICKER_SIZE = 18;
export const MR_TITLE_SIZE = 62;
export const MR_MVP_SIZE = 118;
export const MR_DATE_SIZE = 22;
export const MR_DATE_H = 40;
export const MR_RANK_SIZE = 0.2;
export const MR_FIRST_SIZE = 0.12;
export const MR_LAST_SIZE = 0.24;
export const MR_LOGO = 0.44;
export const MR_PHOTO = 1.08;
export const MR_MARK = 1.22;
export const MR_PILL_H = 0.145;
export const MR_ARENA_SRC = "/mvp-race-arena.jpg";
export const MR_MARK_ALPHA = 0.22;
export const MR_RANK_GOLD = "#e8c75a";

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
  const gap = n >= 8 ? 10 : n >= 6 ? 14 : MR_GAP;
  const bodyH = Math.max(0, boardH - headerH - MR_PAD_BOTTOM);
  const rowH = n > 0 ? (bodyH - gap * (n - 1)) / n : 0;
  const titleW = GRAPHIC_WIDTH - MR_TITLE_CLEAR * 2;
  return {
    header: { x: 0, y: 0, w: GRAPHIC_WIDTH, h: headerH },
    title: {
      x: MR_TITLE_CLEAR,
      y: 52,
      w: titleW,
      h: 168,
    },
    date: {
      x: GRAPHIC_WIDTH * 0.18,
      y: 268,
      w: GRAPHIC_WIDTH * 0.64,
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
  const logoSize = row.h * MR_LOGO;
  const logo = {
    x: row.x + row.h * 0.07,
    y: row.y + row.h * 0.12,
    w: logoSize,
    h: logoSize,
  };
  const photoH = row.h * MR_PHOTO;
  const photoW = row.h * 0.98;
  const photo = {
    x: row.x + row.w - photoW + row.h * 0.02,
    y: row.y + row.h - photoH * 0.93,
    w: photoW,
    h: photoH,
  };
  const copyX = logo.x + logo.w + row.h * 0.05;
  const copyW = Math.max(72, photo.x - copyX - row.h * 0.02);
  const pillH = Math.max(24, row.h * MR_PILL_H);
  const pill = {
    x: copyX,
    y: row.y + row.h - pillH - row.h * 0.07,
    w: copyW,
    h: pillH,
  };
  const rankH = Math.min(44, row.h * MR_RANK_SIZE);
  const rank = {
    x: row.x + row.h * 0.09,
    y: pill.y + pill.h / 2 - rankH / 2,
    w: row.h * 0.42,
    h: rankH,
  };
  const copy = {
    x: copyX,
    y: row.y + row.h * 0.1,
    w: copyW,
    h: Math.max(40, pill.y - (row.y + row.h * 0.1) - row.h * 0.04),
  };
  const markSize = row.h * MR_MARK;
  const mark = {
    x: row.x + row.w * 0.4,
    y: row.y + (row.h - markSize) / 2,
    w: markSize,
    h: markSize,
  };
  return { logo, copy, photo, mark, rank, pill };
};
