import { GRAPHIC_WIDTH } from "../standingsComposer/rankingState";

/** Circled BA — large enough to read, equal pad from top and right. */
export const COMPOSER_BA_SIZE = 72;
export const COMPOSER_BA_INSET = 22;
/** Air between the mark and a title plate, including the purple ring. */
export const COMPOSER_BA_GAP = 12;

export interface ComposerRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const composerBaClearance = (
  size = COMPOSER_BA_SIZE,
  inset = COMPOSER_BA_INSET,
  gap = COMPOSER_BA_GAP,
) => inset + size + gap;

export const composerBaRect = (
  boardW = GRAPHIC_WIDTH,
  size = COMPOSER_BA_SIZE,
  inset = COMPOSER_BA_INSET,
): ComposerRect & { inset: number; size: number } => ({
  x: boardW - inset - size,
  y: inset,
  w: size,
  h: size,
  inset,
  size,
});

export const titlePlateClearOfBa = (
  boardW = GRAPHIC_WIDTH,
  opts: { y?: number; h?: number; size?: number; inset?: number; gap?: number } = {},
): ComposerRect & { clearance: number; ba: ReturnType<typeof composerBaRect> } => {
  const size = opts.size ?? COMPOSER_BA_SIZE;
  const inset = opts.inset ?? COMPOSER_BA_INSET;
  const gap = opts.gap ?? COMPOSER_BA_GAP;
  const clearance = composerBaClearance(size, inset, gap);
  const ba = composerBaRect(boardW, size, inset);
  return {
    x: clearance,
    y: opts.y ?? 0,
    w: Math.max(0, boardW - clearance * 2),
    h: opts.h ?? 0,
    clearance,
    ba,
  };
};

export const rectsOverlap = (a: ComposerRect, b: ComposerRect, gap = 0) =>
  a.x < b.x + b.w + gap &&
  a.x + a.w + gap > b.x &&
  a.y < b.y + b.h + gap &&
  a.y + a.h + gap > b.y;
