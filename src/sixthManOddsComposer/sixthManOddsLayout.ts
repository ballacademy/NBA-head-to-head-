import { composerBaClearance } from "../instagramComposer/composerBaMark";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";

export const SMO_HEADER = 228;
export const SMO_LOCKUP_INSET_X = composerBaClearance();
export const SMO_LOCKUP_INSET_Y = 22;
export const SMO_PAD_X = 28;
export const SMO_LOGO = 0.7;
export const SMO_MUG = 0.82;
export const SMO_ODDS = 84;
export const SMO_MARK = 0.18;
export const SMO_MUG_MARK = 0.55;
export const SMO_TITLE_TYPE = 76;
export const SMO_SUB_TYPE = 28;
export const SMO_KICKER_TYPE = 18;
export const SMO_FIRST_TYPE = 0.16;
export const SMO_LAST_TYPE = 0.38;
export const SMO_LINE_TYPE = 0.11;
export const SMO_ODDS_TYPE = 22;

export interface SmoRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SmoBoardLayout {
  header: SmoRect;
  rows: SmoRect;
  rowH: number;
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
  const rowsH = Math.max(0, boardH - headerH);
  return {
    header: { x: 0, y: 0, w: GRAPHIC_WIDTH, h: headerH },
    rows: { x: 0, y: headerH, w: GRAPHIC_WIDTH, h: rowsH },
    rowH: n > 0 ? rowsH / n : 0,
  };
};

export const sixthManOddsLockup = (layout: SmoBoardLayout): SmoRect => ({
  x: SMO_LOCKUP_INSET_X,
  y: layout.header.y + SMO_LOCKUP_INSET_Y,
  w: GRAPHIC_WIDTH - SMO_LOCKUP_INSET_X * 2,
  h: layout.header.h - SMO_LOCKUP_INSET_Y * 2,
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

export const sixthManOddsRowParts = (row: SmoRect) => {
  const padL = 18;
  const padR = 28;
  const innerX = row.x + padL;
  const innerW = row.w - padL - padR;
  const logoCol = row.h * 0.78;
  const mugCol = row.h * 0.92;
  const copyW = Math.max(40, innerW - logoCol - mugCol);
  const logoSize = row.h * SMO_LOGO;
  const mugSize = row.h * SMO_MUG;
  const mugX = innerX + logoCol + copyW + mugCol - mugSize;
  const mugY = row.y + (row.h - mugSize) / 2;
  return {
    logo: {
      x: innerX + (logoCol - logoSize) / 2,
      y: row.y + (row.h - logoSize) / 2 - logoSize * 0.03,
      w: logoSize,
      h: logoSize,
    },
    copy: {
      x: innerX + logoCol,
      y: row.y,
      w: copyW,
      h: row.h,
    },
    mug: { x: mugX, y: mugY, w: mugSize, h: mugSize },
    mark: {
      x: row.x + row.w - 18 - row.h * 1.15,
      y: row.y + (row.h - row.h * 1.15) / 2,
      w: row.h * 1.15,
      h: row.h * 1.15,
    },
    odds: {
      x: mugX + mugSize - SMO_ODDS - 10,
      y: mugY + mugSize - SMO_ODDS - 8,
      w: SMO_ODDS,
      h: SMO_ODDS,
    },
  };
};
