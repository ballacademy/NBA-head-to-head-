import { composerBaClearance } from "../instagramComposer/composerBaMark";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";

export const SMO_PAD_BOTTOM = 40;
export const SMO_LOCKUP_INSET_X = composerBaClearance();
export const SMO_LOCKUP_INSET_Y = 22;
export const SMO_TITLE_Y = 32;
export const SMO_TITLE_H = 70;
export const SMO_TITLE_TYPE = 64;
export const SMO_SUB_TYPE = 16;
export const SMO_SUB_H = 22;
export const SMO_TITLE_SUB_GAP = 4;
export const SMO_SUB_STACK_GAP = 14;
/** Short metal header. Leftover fattens even rows to the bottom inset. */
export const SMO_HEADER =
  SMO_TITLE_Y + SMO_TITLE_H + SMO_TITLE_SUB_GAP + SMO_SUB_H + SMO_SUB_STACK_GAP;
export const SMO_RADIUS = 3;
export const SMO_PAD_X = 20;
export const SMO_LOGO = 0.5;
export const SMO_MUG = 0.84;
export const SMO_MARK = 0.18;
export const SMO_MUG_MARK = 0.28;
export const SMO_MUG_MARK_SIZE = 0.72;
export const SMO_KICKER_TYPE = 16;
export const SMO_FIRST_TYPE = 0.12;
export const SMO_LAST_TYPE = 0.28;
export const SMO_LINE_TYPE = 0.075;
export const SMO_ODDS_LEAD = 0.3;
export const SMO_ODDS_TYPE = 0.24;
export const SMO_STRIPE = 22;
export const SMO_HAIRLINE = 4;

export interface SmoRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SmoBoardLayout {
  header: SmoRect;
  title: SmoRect;
  sub: SmoRect;
  rows: SmoRect;
  rowH: number;
  radius: number;
}

export const sixthManOddsBoardHeight = (story = false, square = false) => {
  if (story) {
    return STORY_DESIGN_HEIGHT;
  }
  if (square) {
    return GRAPHIC_WIDTH;
  }
  return GRAPHIC_HEIGHT;
};

export const sixthManOddsLayout = (
  rowCount: number,
  boardH = GRAPHIC_HEIGHT,
): SmoBoardLayout => {
  const n = Math.max(1, rowCount);
  const headerH = SMO_HEADER;
  const bodyH = Math.max(0, boardH - headerH - SMO_PAD_BOTTOM);
  const titleW = GRAPHIC_WIDTH - SMO_LOCKUP_INSET_X * 2;
  const subY = SMO_TITLE_Y + SMO_TITLE_H + SMO_TITLE_SUB_GAP;
  return {
    header: { x: 0, y: 0, w: GRAPHIC_WIDTH, h: headerH },
    title: {
      x: SMO_LOCKUP_INSET_X,
      y: SMO_TITLE_Y,
      w: titleW,
      h: SMO_TITLE_H,
    },
    sub: {
      x: SMO_LOCKUP_INSET_X,
      y: subY,
      w: titleW,
      h: SMO_SUB_H,
    },
    rows: {
      x: 0,
      y: headerH,
      w: GRAPHIC_WIDTH,
      h: bodyH,
    },
    rowH: n > 0 ? bodyH / n : 0,
    radius: SMO_RADIUS,
  };
};

export const sixthManOddsLockup = (layout: SmoBoardLayout): SmoRect => ({
  x: layout.title.x,
  y: layout.title.y,
  w: layout.title.w,
  h: layout.sub.y + layout.sub.h - layout.title.y,
});

export const sixthManOddsRowRect = (
  layout: SmoBoardLayout,
  index: number,
): SmoRect => ({
  x: layout.rows.x,
  y: layout.rows.y + index * layout.rowH,
  w: layout.rows.w,
  h: layout.rowH,
});

export const sixthManOddsSize = (rowH: number, favorite: boolean) =>
  rowH * (favorite ? SMO_ODDS_LEAD : SMO_ODDS_TYPE);

export const sixthManOddsRowParts = (row: SmoRect) => {
  const padL = 16;
  const padR = 22;
  const logoCol = Math.max(92, row.h * 0.58);
  const mugSize = row.h * SMO_MUG;
  const oddsW = Math.min(236, Math.max(168, row.h * 0.78));
  const oddsH = Math.max(52, row.h * 0.5);
  const mugX = row.x + row.w - padR - mugSize;
  const mugY = row.y + (row.h - mugSize) / 2;
  const oddsX = mugX - 12 - oddsW;
  const oddsY = row.y + (row.h - oddsH) / 2;
  const copyX = row.x + padL + logoCol;
  const copyW = Math.max(72, oddsX - copyX - 10);
  const logoSize = row.h * SMO_LOGO;
  const markSize = mugSize * SMO_MUG_MARK_SIZE;
  return {
    logo: {
      x: row.x + padL + (logoCol - logoSize) / 2,
      y: row.y + (row.h - logoSize) / 2 - logoSize * 0.03,
      w: logoSize,
      h: logoSize,
    },
    copy: {
      x: copyX,
      y: row.y,
      w: copyW,
      h: row.h,
    },
    odds: {
      x: oddsX,
      y: oddsY,
      w: oddsW,
      h: oddsH,
    },
    mug: { x: mugX, y: mugY, w: mugSize, h: mugSize },
    mark: {
      x: mugX + (mugSize - markSize) / 2,
      y: mugY + (mugSize - markSize) / 2 + markSize * 0.04,
      w: markSize,
      h: markSize,
    },
  };
};
