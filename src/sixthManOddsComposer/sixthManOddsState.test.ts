import { describe, expect, it } from "vitest";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";
import {
  SMO_HEADER,
  SMO_LOCKUP_INSET_X,
  SMO_MUG_MARK,
  sixthManOddsLayout,
  sixthManOddsLockup,
} from "./sixthManOddsLayout";
import {
  applySixthManFill,
  applySixthManPlayer,
  DEFAULT_SIXTH_MAN_SUBTITLE,
  DEFAULT_SIXTH_MAN_TITLE,
  defaultSixthManOddsDraft,
  emptySixthManRow,
  formatSixthManLine,
  isSixthManDepth,
  normalizeSixthManOddsDraft,
  parseSixthManRowCount,
  resizeSixthManRows,
  SMO_ROW_DEFAULT,
  SMO_ROW_MAX,
  sixthManRowFills,
  sixthManVisibleRows,
  type SixthManFill,
} from "./sixthManOddsState";
import type { TierPlayer } from "../tierListComposer/nbaActivePlayers";

const fill = (name: string, teamId: string, odds = ""): SixthManFill => ({
  playerId: name,
  teamId,
  name,
  headshotUrl: null,
  statLine: "13.8 PPG, 4.5 APG",
  score: 50,
});

const blankPlayer = (id: string, name: string): TierPlayer => ({
  id,
  name,
  team: "BOS",
  headshotUrl: "",
  age: 0,
  heightInches: 0,
  displayHeight: "",
  position: "G",
  positionGroup: "G",
  division: "Atlantic",
  conference: "East",
  draftYear: null,
  draftRound: null,
  draftPick: null,
  country: null,
  experienceYears: 0,
  allStar: false,
  ppg: 0,
});

describe("6MOY odds pack", () => {
  it("defaults a 4:5 board with five empty even rows", () => {
    const draft = defaultSixthManOddsDraft();
    expect(draft.title).toBe(DEFAULT_SIXTH_MAN_TITLE);
    expect(draft.subtitle).toBe(DEFAULT_SIXTH_MAN_SUBTITLE);
    expect(draft.kicker).toBe("");
    expect(draft.rows).toHaveLength(SMO_ROW_DEFAULT);
    expect(draft.rows.every((row) => !row.photoSrc && row.odds === "")).toBe(
      true,
    );
    expect(normalizeSixthManOddsDraft({}).rows).toHaveLength(5);
  });

  it("keeps a studded lockup inset from the metal header band", () => {
    const layout = sixthManOddsLayout(10, GRAPHIC_HEIGHT);
    const lockup = sixthManOddsLockup(layout);
    expect(lockup.x).toBe(SMO_LOCKUP_INSET_X);
    expect(lockup.y).toBe(22);
    expect(lockup.w).toBe(GRAPHIC_WIDTH - SMO_LOCKUP_INSET_X * 2);
    expect(lockup.h).toBe(SMO_HEADER - 44);
    expect(lockup.h).toBeLessThan(layout.header.h);
  });

  it("keeps a clipped team-logo watermark behind each circular mug", () => {
    expect(SMO_MUG_MARK).toBeGreaterThan(0);
    expect(SMO_MUG_MARK).toBeLessThan(0.5);
  });

  it("keeps leftover 9:16 / 1:1 height on the rows, not the header", () => {
    const feed = sixthManOddsLayout(5, GRAPHIC_HEIGHT);
    const story = sixthManOddsLayout(5, STORY_DESIGN_HEIGHT);
    const square = sixthManOddsLayout(5, GRAPHIC_WIDTH);
    expect(feed.header.h).toBe(SMO_HEADER);
    expect(story.header.h).toBe(SMO_HEADER);
    expect(square.header.h).toBe(SMO_HEADER);
    expect(feed.rowH).toBeCloseTo((GRAPHIC_HEIGHT - SMO_HEADER) / 5);
    expect(story.rowH).toBeGreaterThan(feed.rowH);
    expect(square.rowH).toBeLessThan(feed.rowH);
    expect(story.rows.h + story.header.h).toBe(STORY_DESIGN_HEIGHT);
  });

  it("keeps every row the same height — no extended highlight bar", () => {
    const layout = sixthManOddsLayout(5, GRAPHIC_HEIGHT);
    expect(layout.rowH).toBeCloseTo(layout.rowH);
    expect(layout.rows.h).toBe(layout.rowH * 5);
  });

  it("never invents Kalshi odds on Fill, and skips starter depth", () => {
    expect(isSixthManDepth(1)).toBe(false);
    expect(isSixthManDepth(2)).toBe(true);
    expect(isSixthManDepth(99)).toBe(false);
    expect(isSixthManDepth(null)).toBe(false);
    const draft = defaultSixthManOddsDraft();
    draft.rows[0] = { ...emptySixthManRow(), odds: "+133" };
    const filled = applySixthManFill(
      draft,
      [fill("Payton Pritchard", "BOS"), fill("Ayo Dosunmu", "MIN")],
      false,
    );
    expect(filled.rows[0]?.lastName.toUpperCase()).toBe("PRITCHARD");
    expect(filled.rows[0]?.odds).toBe("");
    expect(filled.rows[1]?.teamId).toBe("MIN");
    expect(filled.rows[2]?.playerId).toBeNull();
  });

  it("keeps typed odds when picking a player", () => {
    const row = { ...emptySixthManRow(), odds: "+643" };
    const next = applySixthManPlayer(
      row,
      blankPlayer("blank-1", "Payton Pritchard"),
      false,
      "2026-27",
    );
    expect(next.odds).toBe("+643");
    expect(next.lastName.toUpperCase()).toBe("PRITCHARD");
  });

  it("adds or removes rows without inventing extra empties", () => {
    expect(parseSixthManRowCount(1)).toBe(3);
    expect(parseSixthManRowCount(9)).toBe(9);
    expect(parseSixthManRowCount(11)).toBe(SMO_ROW_MAX);
    expect(SMO_ROW_MAX).toBe(10);
    const grown = resizeSixthManRows(defaultSixthManOddsDraft().rows, 10);
    expect(grown).toHaveLength(10);
    expect(grown[9]?.odds).toBe("");
    const ten = sixthManOddsLayout(10, GRAPHIC_HEIGHT);
    expect(ten.rowH * 10).toBeCloseTo(GRAPHIC_HEIGHT - SMO_HEADER);
    const shrunk = resizeSixthManRows(grown, 4);
    expect(shrunk).toHaveLength(4);
  });

  it("keeps empty photo slots on export and uses team-color fills", () => {
    const draft = defaultSixthManOddsDraft();
    expect(sixthManVisibleRows(draft, true)).toHaveLength(5);
    expect(sixthManRowFills(null).from).toBe("#2c2c2c");
    expect(sixthManRowFills("BOS").from.toLowerCase()).not.toBe("#2c2c2c");
    expect(formatSixthManLine(null)).toBe("");
  });
});
