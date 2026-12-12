import { composerBaClearance } from "../instagramComposer/composerBaMark";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";

export const MR_HEADER = 348;
export const MR_PAD_X = 40;
export const MR_PAD_BOTTOM = 36;
export const MR_GAP = 22;
export const MR_RADIUS = 18;
export const MR_TITLE_CLEAR = composerBaClearance();
export const MR_KICKER_SIZE = 18;
export const MR_TITLE_SIZE = 62;
export const MR_MVP_SIZE = 118;
export const MR_DATE_SIZE = 22;
export const MR_DATE_H = 40;
export const MR_RANK_SIZE = 0.14;
export const MR_FIRST_SIZE = 0.15;
export const MR_LAST_SIZE = 0.3;
export const MR_LOGO = 0.58;
export const MR_PHOTO = 0.92;
export const MR_MARK = 1.35;
export const MR_DIAMOND = 34;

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
      x: GRAPHIC_WIDTH * 0.16,
      y: 268,
      w: GRAPHIC_WIDTH * 0.68,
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
  const logoCol = row.h * 0.78;
  const photoW = row.h * MR_PHOTO;
  const logoSize = row.h * MR_LOGO;
  const copyX = row.x + logoCol;
  const copyW = Math.max(40, row.w - logoCol - photoW);
  const photoX = row.x + row.w - photoW;
  const diamond = Math.min(MR_DIAMOND, row.h * 0.22);
  return {
    logo: {
      x: row.x + (logoCol - logoSize) / 2,
      y: row.y + (row.h - logoSize) / 2 - logoSize * 0.03,
      w: logoSize,
      h: logoSize,
    },
    copy: { x: copyX, y: row.y, w: copyW, h: row.h },
    photo: { x: photoX, y: row.y, w: photoW, h: row.h },
    mark: {
      x: photoX - row.h * 0.28,
      y: row.y + (row.h - row.h * MR_MARK) / 2,
      w: row.h * MR_MARK,
      h: row.h * MR_MARK,
    },
    diamond: {
      x: photoX + photoW * 0.72 - diamond / 2,
      y: row.y + row.h / 2 - diamond / 2,
      w: diamond,
      h: diamond,
    },
  };
};
