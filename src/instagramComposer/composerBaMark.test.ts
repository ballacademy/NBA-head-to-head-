import { describe, expect, it } from "vitest";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";
import { bannerBoardRect } from "../standingsComposer/bannerLayout";
import {
  PYR_BA_INSET,
  PYR_BA_SIZE,
  PYR_TITLE_H,
  PYR_TITLE_Y,
  pyramidTitlePlate,
} from "../pyramidComposer/pyramidLayout";
import {
  SMO_LOCKUP_INSET_X,
  sixthManOddsLayout,
  sixthManOddsLockup,
} from "../sixthManOddsComposer/sixthManOddsLayout";
import {
  splitBoardBaClearOfType,
  splitBoardLayout,
} from "../splitBoardComposer/splitBoardLayout";
import { RL_TITLE_BOX_X } from "../rankedLineupsComposer/rankedLineupsLayout";
import { SHOT_PLATE_X } from "../shotChartComposer/shotChartLayout";
import { PICKS_PLATE_X } from "../picksComposer/picksState";
import { mockTradeLayout } from "../mockTradeComposer/mockTradeLayout";
import {
  COMPOSER_BA_GAP,
  COMPOSER_BA_INSET,
  COMPOSER_BA_SIZE,
  composerBaClearance,
  composerBaRect,
  rectsOverlap,
  titlePlateClearOfBa,
} from "./composerBaMark";

describe("circled BA vs title box", () => {
  it("uses equal top/right inset and leaves a gap beside the title plate", () => {
    expect(COMPOSER_BA_INSET).toBeGreaterThan(0);
    expect(PYR_BA_INSET).toBe(COMPOSER_BA_INSET);
    expect(PYR_BA_SIZE).toBe(COMPOSER_BA_SIZE);
    const ba = composerBaRect();
    expect(ba.y).toBe(ba.inset);
    expect(GRAPHIC_WIDTH - (ba.x + ba.w)).toBe(ba.inset);
    const plate = titlePlateClearOfBa(GRAPHIC_WIDTH, { y: 22, h: 96 });
    expect(rectsOverlap(plate, plate.ba)).toBe(false);
    expect(plate.x + plate.w + COMPOSER_BA_GAP).toBeLessThanOrEqual(plate.ba.x);
  });

  it("keeps Pyramid title and BA apart for 4–6 rows and 4:5 / 9:16 / 1:1", () => {
    for (const boardH of [GRAPHIC_HEIGHT, STORY_DESIGN_HEIGHT, GRAPHIC_WIDTH]) {
      const plate = pyramidTitlePlate(GRAPHIC_WIDTH);
      const ba = composerBaRect(GRAPHIC_WIDTH, PYR_BA_SIZE, PYR_BA_INSET);
      expect(plate.y).toBe(PYR_TITLE_Y);
      expect(plate.h).toBe(PYR_TITLE_H);
      expect(boardH).toBeGreaterThan(plate.h);
      expect(rectsOverlap(plate, ba)).toBe(false);
      expect(plate.y).toBeGreaterThanOrEqual(ba.y + ba.h + COMPOSER_BA_GAP);
      expect(plate.x).toBe(composerBaClearance());
      expect(plate.x + plate.w).toBeLessThanOrEqual(ba.x - COMPOSER_BA_GAP);
    }
    expect(composerBaClearance()).toBe(PYR_BA_INSET + PYR_BA_SIZE + COMPOSER_BA_GAP);
  });

  it("keeps 6MOY Odds lockup, standings banner, and Ranked title clear of BA", () => {
    const smo = sixthManOddsLockup(sixthManOddsLayout(5));
    const ba = composerBaRect();
    expect(SMO_LOCKUP_INSET_X).toBe(composerBaClearance());
    expect(rectsOverlap(smo, ba)).toBe(false);
    const banner = bannerBoardRect(1);
    expect(banner.x + banner.w).toBeLessThanOrEqual(ba.x - COMPOSER_BA_GAP);
    expect(RL_TITLE_BOX_X).toBe(composerBaClearance());
    expect(SHOT_PLATE_X).toBe(composerBaClearance());
    expect(PICKS_PLATE_X).toBe(composerBaClearance());
    const mock = mockTradeLayout(2, [2, 2], [0, 0]);
    expect(rectsOverlap(mock.title, mock.ba)).toBe(false);
    expect(mock.title.x + mock.title.w).toBeLessThanOrEqual(
      mock.ba.x - COMPOSER_BA_GAP,
    );
  });

  it("keeps split-board BA in the list mast above MOST EFFICIENT", () => {
    const layout = splitBoardLayout(10);
    expect(splitBoardBaClearOfType(layout)).toBe(true);
    expect(layout.ba.y).toBe(layout.mast.y);
    expect(layout.ba.x).toBe(layout.mast.x);
    expect(layout.kicker.y).toBeGreaterThanOrEqual(layout.ba.y + layout.ba.h);
    expect(rectsOverlap(layout.ba, layout.kicker)).toBe(false);
    expect(rectsOverlap(layout.ba, layout.title)).toBe(false);
    expect(composerBaClearance()).toBe(
      COMPOSER_BA_INSET + COMPOSER_BA_SIZE + COMPOSER_BA_GAP,
    );
  });
});
