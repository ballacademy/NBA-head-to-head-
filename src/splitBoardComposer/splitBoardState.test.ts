import { describe, expect, it } from "vitest";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
} from "../standingsComposer/rankingState";
import { emptyLeaderRows } from "../leaderboardComposer/leaderboardFill";
import { composerBaClearance } from "../instagramComposer/composerBaMark";
import {
  SB_EXTEND,
  SB_LIST_PCT,
  SB_LOGO_INSET,
  splitBoardBaClearOfType,
  splitBoardLayout,
  splitBoardRowParts,
  splitBoardRowRect,
} from "./splitBoardLayout";
import {
  applySplitBoardFill,
  defaultSplitBoardDraft,
  DEFAULT_SPLIT_BOARD_KICKER,
  DEFAULT_SPLIT_BOARD_TITLE,
  normalizeSplitBoardDraft,
  splitBoardBarFill,
  splitBoardExportRows,
  splitBoardInk,
  splitBoardTitleLines,
  SPLIT_BOARD_ROW_DEFAULT,
} from "./splitBoardState";

describe("split board pack", () => {
  it("defaults the Rim Finishers lockup and 10 empty rows", () => {
    const draft = defaultSplitBoardDraft();
    expect(draft.kicker).toBe(DEFAULT_SPLIT_BOARD_KICKER);
    expect(draft.title).toBe(DEFAULT_SPLIT_BOARD_TITLE);
    expect(draft.metric).toBe("fgPct");
    expect(draft.rows).toHaveLength(SPLIT_BOARD_ROW_DEFAULT);
    expect(draft.photoSrc).toBeNull();
    expect(normalizeSplitBoardDraft({}).rows).toHaveLength(10);
  });

  it("keeps a two-word title on one line", () => {
    expect(splitBoardTitleLines("RIM FINISHERS")).toEqual(["RIM FINISHERS"]);
    expect(splitBoardTitleLines("MOST EFFICIENT RIM FINISHERS")).toHaveLength(2);
  });

  it("extends the highlighted bar into the photo", () => {
    const ten = splitBoardLayout(10, false, GRAPHIC_HEIGHT);
    expect(ten.list.w).toBe(Math.round(GRAPHIC_WIDTH * SB_LIST_PCT));
    expect(ten.photo.w).toBe(GRAPHIC_WIDTH - ten.list.w);
    const quiet = splitBoardRowRect(ten, 3, false);
    const hot = splitBoardRowRect(ten, 3, true);
    expect(hot.w).toBe(quiet.w + SB_EXTEND);
    expect(hot.x + hot.w).toBeGreaterThan(ten.list.x + ten.list.w);
    expect(hot.x + hot.w).toBeLessThanOrEqual(GRAPHIC_WIDTH);
    const mirrored = splitBoardLayout(10, true, GRAPHIC_HEIGHT);
    const hotMirror = splitBoardRowRect(mirrored, 3, true, true);
    expect(hotMirror.x).toBeLessThan(mirrored.barX);
  });

  it("uses black ink on light bars and white on dark", () => {
    expect(splitBoardInk("#C4CED4")).toBe("#111111");
    expect(splitBoardInk("#552583")).toBe("#ffffff");
    expect(splitBoardBarFill(null)).toBe("#4d4d4d");
  });

  it("hides ghost ranks in preview the way export does", () => {
    const draft = defaultSplitBoardDraft();
    expect(splitBoardExportRows(draft, false, false)).toHaveLength(0);
    const filled = applySplitBoardFill(
      draft,
      [
        {
          playerId: "1",
          teamId: "SAS",
          name: "Dylan Harper",
          headshotUrl: null,
          value: 0.73,
        },
      ],
      false,
    );
    expect(splitBoardExportRows(filled, false, false)).toHaveLength(1);
    expect(filled.highlightIndex).toBe(0);
    expect(filled.rows[0]?.lastName.toUpperCase()).toBe("HARPER");
    expect(filled.rows[0]?.value).toContain("%");
  });

  it("keeps team logos inside a padded badge slot and BA above the kicker", () => {
    const layout = splitBoardLayout(10, false, GRAPHIC_HEIGHT);
    const bar = splitBoardRowRect(layout, 0, false);
    const parts = splitBoardRowParts(layout, bar);
    expect(parts.badge.x).toBeGreaterThanOrEqual(bar.x + SB_LOGO_INSET - 0.01);
    expect(parts.badge.x + parts.badge.w).toBeLessThanOrEqual(
      parts.names.x - 0.01,
    );
    expect(parts.badge.y).toBeGreaterThanOrEqual(bar.y);
    expect(parts.badge.y + parts.badge.h).toBeLessThanOrEqual(bar.y + bar.h);
    expect(parts.logo.x).toBeGreaterThan(parts.badge.x);
    expect(parts.logo.x + parts.logo.w).toBeLessThan(
      parts.badge.x + parts.badge.w,
    );
    expect(splitBoardBaClearOfType(layout)).toBe(true);
    expect(layout.ba.y + layout.ba.h).toBeLessThanOrEqual(layout.kicker.y);
    expect(layout.title.y).toBeGreaterThan(layout.kicker.y + layout.kicker.h);
    expect(composerBaClearance()).toBe(106);
    const hidden = splitBoardLayout(10, false, GRAPHIC_HEIGHT, 1, false);
    expect(hidden.ba.h).toBe(0);
    expect(hidden.kicker.y).toBe(hidden.mast.y);
    expect(hidden.rowH).toBeGreaterThan(layout.rowH);
  });

  it("keeps leftover 9:16 / 1:1 height on the photo column", () => {
    const fourByFive = splitBoardLayout(10, false, GRAPHIC_HEIGHT);
    const square = splitBoardLayout(5, false, GRAPHIC_WIDTH);
    expect(square.photo.h).toBe(GRAPHIC_WIDTH);
    expect(fourByFive.photo.h).toBe(GRAPHIC_HEIGHT);
    expect(emptyLeaderRows(10)).toHaveLength(10);
  });
});
