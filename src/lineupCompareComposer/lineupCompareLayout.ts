import { composerBaClearance } from "../instagramComposer/composerBaMark";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";

export const LC_BRAND_H = 32;
export const LC_KICKER = 48;
export const LC_PAD_X = 22;
export const LC_PAD_BOTTOM = 22;
export const LC_SECTION_GAP = 10;
export const LC_CARD_GAP = 10;
export const LC_PLATE_H = 86;
export const LC_PLATE_PAD = 4;
export const LC_TITLE_SIZE = 58;
export const LC_TITLE_TRACK = -0.02;
export const LC_TITLE_WORD = 0.18;
export const LC_TITLE_LINE = LC_TITLE_SIZE * 0.92;
export const LC_TITLE_TOP = 50;
export const LC_TITLE_BOTTOM = 12;
export const LC_BRAND_SIZE = 22;
export const LC_KICKER_SIZE = 18;
export const LC_NAME_SIZE = 15;
export const LC_NAME_H = 16;
export const LC_NAME_TRACK = 0.04;
export const LC_NUM_SIZE = 20;
export const LC_NUM_H = 20;
export const LC_NUM_TRACK = 0.04;
export const LC_SUB_SIZE = 13;
export const LC_SUB_GAP = 2;
export const LC_SUB_LINE = 1.25;
export const LC_SUB_TRACK = 0.02;
export const LC_SUB_FIT = 1.24;
export const LC_SUB_WEIGHT = 800;
export const LC_NAME_WEIGHT = 900;
export const LC_WORD_SIZE = 72;
export const LC_TITLE_CLEAR = composerBaClearance();
export const LC_PLATE_TEXT_INSET = LC_PLATE_PAD * 2 + 10;
export const LC_SLOT_MIN = 5;
export const LC_SLOT_MAX = 7;
export const LC_SLOT_COUNT = 5;
export type LineupCompareSlotCount = 5 | 6 | 7;

export const clampLineupCompareSlotCount = (
  value: unknown,
  fallback: LineupCompareSlotCount = LC_SLOT_COUNT,
): LineupCompareSlotCount => {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) {
    return fallback;
  }
  const rounded = Math.round(n);
  if (rounded <= LC_SLOT_MIN) {
    return 5;
  }
  if (rounded >= LC_SLOT_MAX) {
    return 7;
  }
  return 6;
};

export const lineupComparePlateTypeLayout = (
  plateH: number,
  subLines: number,
  subSize: number,
) => {
  const lines = Math.max(0, subLines);
  const size = subLines > 0 ? subSize : 0;
  const subBand =
    lines > 0 ? LC_SUB_GAP + lines * size * LC_SUB_LINE : 0;
  const stack = LC_NUM_H + LC_NAME_H + subBand;
  const start = (plateH - stack) / 2;
  return {
    stack,
    start,
    numberY: start + LC_NUM_H / 2,
    nameY: start + LC_NUM_H + LC_NAME_H / 2,
    subY: (index: number) =>
      start +
      LC_NUM_H +
      LC_NAME_H +
      LC_SUB_GAP +
      (index + 0.5) * size * LC_SUB_LINE,
  };
};

export interface LcRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LcBoardLayout {
  header: LcRect;
  title: LcRect;
  sections: [LcRect, LcRect];
  kickerH: number;
  cardW: number;
  cardH: number;
  cardGap: number;
  padX: number;
  plateH: number;
  cols: LineupCompareSlotCount;
}

export const lineupCompareBoardHeight = (story = false, square = false) => {
  if (story) {
    return STORY_DESIGN_HEIGHT;
  }
  if (square) {
    return GRAPHIC_WIDTH;
  }
  return GRAPHIC_HEIGHT;
};

export const lineupCompareTitleWidth = () =>
  GRAPHIC_WIDTH - LC_TITLE_CLEAR * 2;

export const lineupCompareHeaderHeight = (titleLines = 2) => {
  const lines = Math.max(1, Math.min(4, titleLines));
  return LC_TITLE_TOP + lines * LC_TITLE_LINE + LC_TITLE_BOTTOM;
};

export const lineupCompareLayout = (
  boardH = GRAPHIC_HEIGHT,
  titleLines = 2,
  slotCount: number = LC_SLOT_COUNT,
): LcBoardLayout => {
  const cols = clampLineupCompareSlotCount(slotCount);
  const headerH = lineupCompareHeaderHeight(titleLines);
  const padX = LC_PAD_X;
  const kickerH = LC_KICKER;
  const bodyH = Math.max(0, boardH - headerH - LC_PAD_BOTTOM);
  const sectionH = Math.max(kickerH + 80, (bodyH - LC_SECTION_GAP) / 2);
  const cardH = Math.max(80, sectionH - kickerH);
  const cardW =
    (GRAPHIC_WIDTH - padX * 2 - LC_CARD_GAP * (cols - 1)) / cols;
  const sectionW = GRAPHIC_WIDTH;
  const titleW = lineupCompareTitleWidth();
  return {
    header: { x: 0, y: 0, w: GRAPHIC_WIDTH, h: headerH },
    title: {
      x: LC_TITLE_CLEAR,
      y: LC_TITLE_TOP,
      w: titleW,
      h: Math.max(1, Math.min(4, titleLines)) * LC_TITLE_LINE,
    },
    sections: [
      { x: 0, y: headerH, w: sectionW, h: sectionH },
      {
        x: 0,
        y: headerH + sectionH + LC_SECTION_GAP,
        w: sectionW,
        h: sectionH,
      },
    ],
    kickerH,
    cardW,
    cardH,
    cardGap: LC_CARD_GAP,
    padX,
    plateH: LC_PLATE_H,
    cols,
  };
};

export const lineupCompareCardRect = (
  layout: LcBoardLayout,
  side: number,
  col: number,
): LcRect => {
  const section = layout.sections[side] ?? layout.sections[0]!;
  return {
    x: layout.padX + col * (layout.cardW + layout.cardGap),
    y: section.y + layout.kickerH,
    w: layout.cardW,
    h: layout.cardH,
  };
};

export const lineupCompareKickerRect = (
  layout: LcBoardLayout,
  side: number,
): LcRect => {
  const section = layout.sections[side] ?? layout.sections[0]!;
  return {
    x: layout.padX,
    y: section.y,
    w: GRAPHIC_WIDTH - layout.padX * 2,
    h: layout.kickerH,
  };
};
