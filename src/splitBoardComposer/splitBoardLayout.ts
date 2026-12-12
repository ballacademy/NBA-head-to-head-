import {
  COMPOSER_BA_SIZE,
  rectsOverlap,
  type ComposerRect,
} from "../instagramComposer/composerBaMark";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";

export const SB_LIST_PCT = 0.56;
export const SB_PAD_X = 28;
export const SB_PAD_Y = 36;
export const SB_BA = COMPOSER_BA_SIZE;
export const SB_BA_GAP = 12;
export const SB_KICKER_H = 32;
export const SB_TITLE_H = 92;
export const SB_TITLE_TWO_H = 148;
export const SB_SUB_H = 32;
export const SB_MAST_GAP = 14;
export const SB_ROW_GAP = 8;
export const SB_LOGO_INSET = 10;
export const SB_LOGO_NAME_GAP = 14;
export const SB_EXTEND = 108;
export const SB_VALUE_W = 148;
export const SB_BAR_RADIUS = 2;
export const SB_PANEL = "#d8d8d8";
export const SB_INK = "#111111";
export const SB_EMPTY_BAR = "#4d4d4d";

export const SB_KICKER_TYPE = 24;
export const SB_TITLE_TYPE = 78;
export const SB_TITLE_TWO_TYPE = 56;
export const SB_SUB_TYPE = 20;
export const SB_FIRST_TYPE = 0.22;
export const SB_LAST_TYPE = 0.46;
export const SB_VALUE_TYPE = 0.4;
export const SB_FIRST_CAP = 22;
export const SB_LAST_CAP = 46;
export const SB_VALUE_CAP = 42;

export interface SplitBoardRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SplitBoardBoardLayout {
  list: SplitBoardRect;
  photo: SplitBoardRect;
  mast: SplitBoardRect;
  ba: SplitBoardRect;
  kicker: SplitBoardRect;
  title: SplitBoardRect;
  subtitle: SplitBoardRect;
  rows: SplitBoardRect;
  rowH: number;
  rowGap: number;
  innerW: number;
  barX: number;
  barW: number;
  extend: number;
  logoSlot: number;
  badge: number;
}

export const splitBoardBoardHeight = (story = false, square = false) => {
  if (story) {
    return STORY_DESIGN_HEIGHT;
  }
  if (square) {
    return GRAPHIC_WIDTH;
  }
  return GRAPHIC_HEIGHT;
};

export const splitBoardMastH = (titleLines = 1, showBa = true) =>
  (showBa ? SB_BA + SB_BA_GAP : 0) +
  SB_KICKER_H +
  (titleLines > 1 ? SB_TITLE_TWO_H : SB_TITLE_H) +
  SB_SUB_H +
  10;

/** Light list pane + full-bleed photo. Highlighted bar extends into the crop. */
export const splitBoardLayout = (
  rowCount: number,
  mirror = false,
  boardH = GRAPHIC_HEIGHT,
  titleLines = 1,
  showBa = true,
): SplitBoardBoardLayout => {
  const n = Math.max(0, rowCount);
  const listW = Math.round(GRAPHIC_WIDTH * SB_LIST_PCT);
  const photoW = GRAPHIC_WIDTH - listW;
  const listX = mirror ? photoW : 0;
  const photoX = mirror ? 0 : listW;
  const innerW = Math.max(0, listW - SB_PAD_X * 2);
  const mastH = splitBoardMastH(titleLines, showBa);
  const mast: SplitBoardRect = {
    x: listX + SB_PAD_X,
    y: SB_PAD_Y,
    w: innerW,
    h: mastH,
  };
  const ba: SplitBoardRect = showBa
    ? { x: mast.x, y: mast.y, w: SB_BA, h: SB_BA }
    : { x: mast.x, y: mast.y, w: 0, h: 0 };
  const kicker: SplitBoardRect = {
    x: mast.x,
    y: mast.y + (showBa ? SB_BA + SB_BA_GAP : 0),
    w: innerW,
    h: SB_KICKER_H,
  };
  const titleH = titleLines > 1 ? SB_TITLE_TWO_H : SB_TITLE_H;
  const title: SplitBoardRect = {
    x: mast.x,
    y: kicker.y + kicker.h + 2,
    w: innerW,
    h: titleH,
  };
  const subtitle: SplitBoardRect = {
    x: mast.x,
    y: title.y + title.h + 4,
    w: innerW,
    h: SB_SUB_H,
  };
  const rowsY = mast.y + mastH + SB_MAST_GAP;
  const rowsH = Math.max(0, boardH - rowsY - SB_PAD_Y);
  const rowGap = n > 1 ? SB_ROW_GAP : 0;
  const rowH = n > 0 ? (rowsH - rowGap * (n - 1)) / n : 0;
  const barX = listX + SB_PAD_X;
  const badge = rowH > 0 ? Math.min(rowH - SB_LOGO_INSET * 2, rowH * 0.78) : 0;
  const logoSlot = badge > 0 ? SB_LOGO_INSET + badge + SB_LOGO_NAME_GAP : 0;
  return {
    list: { x: listX, y: 0, w: listW, h: boardH },
    photo: { x: photoX, y: 0, w: photoW, h: boardH },
    mast,
    ba,
    kicker,
    title,
    subtitle,
    rows: { x: barX, y: rowsY, w: innerW, h: rowsH },
    rowH,
    rowGap,
    innerW,
    barX,
    barW: innerW,
    extend: SB_EXTEND,
    logoSlot,
    badge,
  };
};

export const splitBoardRowRect = (
  layout: SplitBoardBoardLayout,
  index: number,
  highlighted: boolean,
  mirror = false,
): SplitBoardRect => {
  const y = layout.rows.y + index * (layout.rowH + layout.rowGap);
  const extra = highlighted ? layout.extend : 0;
  if (mirror) {
    return {
      x: layout.barX - extra,
      y,
      w: layout.barW + extra,
      h: layout.rowH,
    };
  }
  return {
    x: layout.barX,
    y,
    w: layout.barW + extra,
    h: layout.rowH,
  };
};

export const splitBoardRowParts = (
  layout: SplitBoardBoardLayout,
  bar: SplitBoardRect,
) => {
  const badgeSize = layout.badge;
  const badge: SplitBoardRect = {
    x: bar.x + SB_LOGO_INSET,
    y: bar.y + (bar.h - badgeSize) / 2,
    w: badgeSize,
    h: badgeSize,
  };
  const logoPad = badgeSize * 0.14;
  const logo: SplitBoardRect = {
    x: badge.x + logoPad,
    y: badge.y + logoPad,
    w: badgeSize - logoPad * 2,
    h: badgeSize - logoPad * 2,
  };
  const namesX = bar.x + layout.logoSlot;
  const valueX = bar.x + bar.w - SB_VALUE_W;
  return {
    badge,
    logo,
    names: {
      x: namesX,
      y: bar.y,
      w: Math.max(40, valueX - namesX),
      h: bar.h,
    },
    value: {
      x: valueX,
      y: bar.y,
      w: SB_VALUE_W,
      h: bar.h,
    },
  };
};

export const splitBoardBaClearOfType = (layout: SplitBoardBoardLayout) =>
  layout.ba.w <= 0 ||
  (!rectsOverlap(layout.ba as ComposerRect, layout.kicker as ComposerRect) &&
    !rectsOverlap(layout.ba as ComposerRect, layout.title as ComposerRect));
