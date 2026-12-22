import { describe, expect, it } from "vitest";
import {
  EXPORT_HEIGHT,
  EXPORT_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";
import { ET_LOGO_FIT } from "../everyTeamComposer/everyTeamLayout";
import { getPlayer } from "../tierListComposer/nbaActivePlayers";
import {
  GRAPHIC_ASPECT,
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  PYRAMID_ROWS,
  PYRAMID_SLOT_COUNT,
  PYR_CELL,
  PYR_CELL_FILL,
  PYR_CELL_STUD,
  PYR_FIELD,
  PYR_FIELD_DOT,
  PYR_FIELD_DOT_INK,
  PYR_FIELD_DOT_R,
  PYR_FIELD_GRID,
  PYR_LOGO_INSET,
  PYR_NAME_BAR,
  PYR_PLATE,
  PYR_CUTOUT_ALPHA,
  PYR_CUTOUT_DILATE,
  PYR_DEFAULT_ROWS,
  PYR_MAX_ROWS,
  PYR_MIN_ROWS,
  PYR_BA_INSET,
  PYR_BA_SIZE,
  PYR_BRAND_GAP,
  PYR_BRAND_H,
  PYR_BRAND_Y,
  PYR_HEADER_H,
  PYR_PAD_BOTTOM,
  PYR_ROW_GAP,
  PYR_STACK_TOP,
  PYR_TITLE_H,
  PYR_TITLE_SIZE,
  PYR_TITLE_Y,
  clampPyramidRows,
  opaqueSpanFromAlphas,
  pyramidCellRect,
  pyramidMetrics,
  pyramidSlotCount,
} from "./pyramidLayout";
import {
  applyPyramidPick,
  coyCoachLadder,
  createEmptyPyramidSlots,
  DEFAULT_PYRAMID_TITLE,
  fillPyramidFromPlayers,
  mvpPlayerLadder,
  expandPyramidTitle,
  pyramidAwardFromTitle,
  pyramidAwardLadder,
  pyramidBoardEmpty,
  pyramidLadderKind,
  DEFAULT_BRAND,
  defaultPyramidDraft,
  parsePyramidRows,
  pyramidSlotPops,
  PYRAMID_HEADSHOT_PAN,
  resizePyramidSlots,
  usedPyramidPlayerIds,
  fitPyramidNameSize,
} from "./pyramidState";

describe("pyramid composer", () => {
  it("keeps a 4:5 board and a 4–6 row triangular stack", () => {
    expect(GRAPHIC_WIDTH).toBe(1200);
    expect(GRAPHIC_HEIGHT).toBe(1500);
    expect(GRAPHIC_ASPECT).toBeCloseTo(0.8);
    expect(EXPORT_WIDTH).toBe(2400);
    expect(EXPORT_HEIGHT).toBe(3000);
    expect(PYR_MIN_ROWS).toBe(4);
    expect(PYR_MAX_ROWS).toBe(6);
    expect(clampPyramidRows(3)).toBe(4);
    expect(clampPyramidRows(7)).toBe(6);
    expect(pyramidSlotCount(4)).toBe(10);
    expect(pyramidSlotCount(5)).toBe(15);
    expect(pyramidSlotCount(6)).toBe(21);
    expect(PYRAMID_ROWS).toEqual([1, 2, 3, 4]);
    expect(PYRAMID_SLOT_COUNT).toBe(10);
    expect(createEmptyPyramidSlots()).toHaveLength(10);
    expect(createEmptyPyramidSlots(6)).toHaveLength(21);
  });

  it("keeps heads in-square under a brand+title lockup and fills to the bottom inset", () => {
    expect(PYR_BRAND_H).toBe(36);
    expect(PYR_BRAND_GAP).toBe(12);
    expect(PYR_BRAND_Y).toBe(PYR_BA_INSET);
    expect(PYR_TITLE_Y).toBe(PYR_BRAND_Y + PYR_BRAND_H + PYR_BRAND_GAP);
    expect(PYR_TITLE_Y).toBeLessThan(PYR_BA_INSET + PYR_BA_SIZE);
    expect(PYR_BRAND_Y + PYR_BRAND_H + PYR_BRAND_GAP).toBe(PYR_TITLE_Y);
    expect(PYR_TITLE_H).toBe(80);
    expect(PYR_TITLE_SIZE).toBe(64);
    expect(PYR_HEADER_H).toBe(PYR_TITLE_Y + PYR_TITLE_H);
    expect(PYR_STACK_TOP).toBe(12);
    expect(PYR_ROW_GAP).toBe(16);
    expect(PYR_PAD_BOTTOM).toBe(36);
    const titleBottom = PYR_HEADER_H;
    for (const rows of [4, 5, 6] as const) {
      const metrics = pyramidMetrics(rows);
      expect(metrics.pop).toBe(0);
      expect(metrics.rowGap).toBe(PYR_ROW_GAP);
      expect(metrics.padTop).toBe(PYR_STACK_TOP);
      expect(metrics.originY).toBe(titleBottom + PYR_STACK_TOP);
      expect(
        metrics.originY +
          metrics.rowCount * metrics.cellH +
          (metrics.rowCount - 1) * metrics.rowGap,
      ).toBeCloseTo(GRAPHIC_HEIGHT - PYR_PAD_BOTTOM);
      const first = pyramidCellRect(0, rows);
      expect(first.y - titleBottom).toBe(PYR_STACK_TOP);
      expect(first.pop).toBe(0);
      expect(first.h).toBeGreaterThanOrEqual(first.w);
      expect(first.w).toBeGreaterThan(150);
      const last = pyramidCellRect(metrics.slotCount - 1, rows);
      expect(GRAPHIC_HEIGHT - (last.y + last.h)).toBeCloseTo(PYR_PAD_BOTTOM);
      expect(last.x).toBeGreaterThanOrEqual(0);
      expect(last.x + last.w).toBeLessThanOrEqual(GRAPHIC_WIDTH);
    }
    const story = pyramidMetrics(4, STORY_DESIGN_HEIGHT);
    expect(story.originY).toBe(pyramidMetrics(4).originY);
    expect(story.padTop).toBe(PYR_STACK_TOP);
    expect(story.rowGap).toBe(PYR_ROW_GAP);
    expect(story.cellH).toBeGreaterThan(pyramidMetrics(4).cellH);
    expect(
      story.originY + 4 * story.cellH + 3 * story.rowGap,
    ).toBeCloseTo(STORY_DESIGN_HEIGHT - PYR_PAD_BOTTOM);
    expect(pyramidMetrics(6).cellW).toBeLessThan(pyramidMetrics(4).cellW);
    expect(PYR_CELL).toBe(pyramidMetrics(PYR_DEFAULT_ROWS).cell);
    expect(PYR_CELL).toBeGreaterThan(200);
    expect(pyramidCellRect(0).x).toBeGreaterThan(pyramidCellRect(6).x);
    expect(pyramidCellRect(9).x + pyramidCellRect(9).w).toBeLessThanOrEqual(
      GRAPHIC_WIDTH,
    );
  });

  it("infers 5/6 rows from slot counts and resizes without dropping filled photos", () => {
    expect(parsePyramidRows(undefined, 10)).toBe(4);
    expect(parsePyramidRows(undefined, 15)).toBe(5);
    expect(parsePyramidRows(undefined, 21)).toBe(6);
    expect(parsePyramidRows(6, 10)).toBe(6);
    const ten = createEmptyPyramidSlots(4);
    expect(resizePyramidSlots(ten, 6)).toHaveLength(21);
    expect(resizePyramidSlots(createEmptyPyramidSlots(6), 4)).toHaveLength(10);
    const draft = defaultPyramidDraft();
    expect(draft.title).toBe(DEFAULT_PYRAMID_TITLE);
    expect(draft.brand).toBe(DEFAULT_BRAND);
    expect(draft.showBa).toBe(true);
    expect(draft.rows).toBe(4);
    expect(draft.slots.every((slot) => slot.playerId === null)).toBe(true);
    expect(draft.showNames).toBe(true);
    expect(draft.showRankPip).toBe(true);
  });

  it("uses a matte obsidian field and a high-contrast title plate", () => {
    expect(PYR_FIELD).toBe("#0A0A0D");
    expect(PYR_PLATE).toBe("#12141A");
    expect(PYR_NAME_BAR.toLowerCase()).not.toBe("#0a0a0d");
    expect(PYR_LOGO_INSET).toBe(1 - ET_LOGO_FIT);
    expect(PYR_HEADER_H).toBe(PYR_TITLE_Y + PYR_TITLE_H);
    expect(PYR_FIELD_GRID).toBe(48);
    expect(PYR_FIELD_DOT).toBe(12);
    expect(PYR_FIELD_DOT_R).toBe(1.1);
    expect(PYR_FIELD_DOT_INK).toContain("0.09");
  });

  it("fills empty squares with a shinier kyber violet, not magenta studs", () => {
    expect(PYR_CELL_FILL.toLowerCase()).toBe("#6a00e6");
    const fillR = Number.parseInt(PYR_CELL_FILL.slice(1, 3), 16);
    const fillB = Number.parseInt(PYR_CELL_FILL.slice(5, 7), 16);
    expect(fillB).toBeGreaterThan(fillR);
    const studR = Number.parseInt(PYR_CELL_STUD.slice(1, 3), 16);
    const studB = Number.parseInt(PYR_CELL_STUD.slice(5, 7), 16);
    expect(studR).toBeGreaterThan(180);
    expect(studB).toBeGreaterThan(200);
    expect(PYR_CELL_STUD.toLowerCase()).not.toBe("#b026ff");
  });

  it("keeps default headshots inside the square instead of popping out", () => {
    const columns = Uint8Array.from({ length: 40 }, (_, index) =>
      index >= 12 && index <= 27 ? 200 : 0,
    );
    const span = opaqueSpanFromAlphas(columns, PYR_CUTOUT_ALPHA, 2);
    expect(span).toEqual({ left: 10, right: 30 });
    expect(opaqueSpanFromAlphas(new Uint8Array(16), 40, PYR_CUTOUT_DILATE)).toBeNull();
    expect(PYRAMID_HEADSHOT_PAN.zoom).toBe(1);
    expect(PYRAMID_HEADSHOT_PAN.x).toBe(0.5);
    expect(PYRAMID_HEADSHOT_PAN.y).toBe(1);
  });

  it("fills a slot from a player and keeps the headshot in-square", () => {
    const luka = getPlayer("3945274")!;
    const next = applyPyramidPick(createEmptyPyramidSlots(), 6, luka);
    expect(next).toHaveLength(10);
    expect(next[6]?.playerId).toBe(luka.id);
    expect(next[6]?.teamId).toBe(luka.team);
    expect(next[6]?.pan).toEqual(PYRAMID_HEADSHOT_PAN);
    const snyder = getPlayer("coach-ATL")!;
    expect(snyder.headshotUrl).toMatch(/coaches\/65\//);
    const coached = applyPyramidPick(createEmptyPyramidSlots(), 0, snyder);
    expect(coached[0]?.pan.y).toBeCloseTo(0.18);
    expect(fitPyramidNameSize("GILGEOUS-ALEXANDER", 80, 16)).toBeLessThan(16);
    expect(fitPyramidNameSize("TATUM", 200, 16)).toBe(16);
    expect(usedPyramidPlayerIds(next)[luka.id]).toMatch(/^Slot /);
    expect(pyramidSlotPops(next[6]!)).toBe(false);
    expect(
      pyramidSlotPops({
        ...next[6]!,
        customPhoto: true,
        photoSrc: "data:image/png;base64,xx",
      }),
    ).toBe(false);
  });

  it("fills ten squares from a COY coach ladder or an MVP scoring ladder", () => {
    expect(pyramidBoardEmpty(createEmptyPyramidSlots())).toBe(true);
    expect(pyramidLadderKind("NBA COY PYRAMID")).toBe("coach");
    expect(pyramidLadderKind("NBA PLAYER PYRAMID")).toBe("player");
    expect(pyramidAwardFromTitle("NBA MVP PYRAMID")).toBe("mvp");
    expect(pyramidAwardFromTitle("NBA DPOY PYRAMID")).toBe("dpoy");
    expect(expandPyramidTitle("COY")).toBe("NBA COY PYRAMID");
    expect(expandPyramidTitle("MVP")).toBe("NBA MVP PYRAMID");
    expect(expandPyramidTitle("NBA MVP PYRAMID")).toBe("NBA MVP PYRAMID");
    expect(pyramidAwardLadder("roy", 4).every((player) => player.experienceYears <= 1)).toBe(
      true,
    );
    const coaches = coyCoachLadder(10);
    expect(coaches).toHaveLength(10);
    expect(coaches[0]?.id).toBe("coach-BOS");
    const filled = fillPyramidFromPlayers(4, coaches);
    expect(filled.filter((slot) => slot.playerId).length).toBe(10);
    expect(filled[0]?.playerId).toBe("coach-BOS");
    expect(filled[0]?.photoSrc).toBeTruthy();
    expect(
      filled.every(
        (slot) => slot.photoSrc && !slot.photoSrc.includes("nba-logos"),
      ),
    ).toBe(true);
    expect(coaches.every((coach) => !coach.headshotUrl.includes("nba-logos"))).toBe(
      true,
    );
    const mvp = mvpPlayerLadder(10);
    expect(mvp).toHaveLength(10);
    expect(mvp[0]!.ppg).toBeGreaterThanOrEqual(mvp[9]!.ppg);
  });
});
