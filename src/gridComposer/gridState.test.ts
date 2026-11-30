import { describe, expect, it } from "vitest";
import { getPlayer } from "../tierListComposer/nbaActivePlayers";
import {
  gridCellRect,
  gridHeaderStack,
  gridPlacements,
  gridTemplate,
} from "./gridLayout";
import {
  applyGridPreset,
  defaultGridDraft,
  emptyGridCell,
  fillGridCellFromPlayer,
  fillGridFromStandouts,
  GRID_BRAND_DEFAULT,
  gridCellCount,
  normalizeGridDraft,
  presetForShape,
  resizeGridDraft,
  swapGridCells,
} from "./gridState";

describe("grid poster layouts", () => {
  it("places a 2x2 as a reading-order square", () => {
    const draft = defaultGridDraft("quad");
    expect(draft.preset).toBe("2x2");
    expect(gridCellCount(draft.columnRows)).toBe(4);
    expect(gridPlacements(draft).map((cell) => [cell.col, cell.row])).toEqual([
      [1, 1],
      [2, 1],
      [1, 2],
      [2, 2],
    ]);
    const inner = gridCellRect(draft, gridPlacements(draft)[0]!);
    const sibling = gridCellRect(draft, gridPlacements(draft)[1]!);
    expect(inner.w).toBeCloseTo(inner.h, 5);
    expect(sibling.w).toBeCloseTo(inner.w, 5);
  });

  it("builds a 1+3 hero column plus three stacked photos", () => {
    const draft = applyGridPreset(defaultGridDraft("scratch"), "1+3");
    expect(draft.preset).toBe("1+3");
    expect(draft.cols).toBe(2);
    expect(draft.columnRows).toEqual([1, 3]);
    expect(gridTemplate(draft)).toEqual({ cols: 2, rows: 3 });
    const places = gridPlacements(draft);
    expect(places).toHaveLength(4);
    expect(places[0]).toMatchObject({ col: 1, row: 1, rowSpan: 3 });
    expect(places[1]).toMatchObject({ col: 2, row: 1, rowSpan: 1 });
    expect(places[2]).toMatchObject({ col: 2, row: 2, rowSpan: 1 });
    expect(places[3]).toMatchObject({ col: 2, row: 3, rowSpan: 1 });
  });

  it("keeps custom column counts as a custom preset", () => {
    const draft = resizeGridDraft(defaultGridDraft("scratch"), 2, [1, 2]);
    expect(draft.preset).toBe("custom");
    expect(presetForShape(2, [1, 3])).toBe("1+3");
    expect(draft.cells).toHaveLength(3);
  });

  it("locks quad drafts to 2x2 even if stored as 3x3", () => {
    const draft = normalizeGridDraft(
      { title: "Four", preset: "3x3", cells: [emptyGridCell()] },
      "quad",
    );
    expect(draft.preset).toBe("2x2");
    expect(draft.cells).toHaveLength(4);
    expect(draft.showTitle).toBe(true);
  });

  it("swaps cells and fills standouts into empty slots", () => {
    const first = fillGridCellFromPlayer(emptyGridCell(), "4066354");
    const blank = defaultGridDraft("quad");
    const withStar = { ...blank, cells: [first, ...blank.cells.slice(1)] };
    const swapped = swapGridCells(withStar, 0, 1);
    expect(swapped.cells[1]?.playerId).toBe(first.playerId);
    expect(swapped.cells[0]?.playerId).toBeNull();
    const filled = fillGridFromStandouts(blank, [
      {
        athleteId: "4066354",
        name: "Payton Pritchard",
        teamId: "BOS",
        badge: "32 PTS",
        flags: [],
        line: "32 PTS",
        score: 32,
        game: {
          eventId: "1",
          gameDate: "2026-11-28",
          teamId: "BOS",
          opponentId: "NYK",
          opponentAbbrev: "NYK",
          result: "W",
          playerScore: "110",
          opponentScore: "100",
          resultLine: "W",
          dateLabel: "Nov 28",
          stats: {
            pts: "32",
            reb: "8",
            ast: "11",
            stl: "1",
            blk: "1",
            fg: "12-20",
            three: "2-6",
            tov: "3",
            min: "34",
          },
        },
      },
    ]);
    expect(filled.cells[0]?.playerId).toBe("4066354");
    expect(filled.cells[0]?.statValue).toBe("32");
    const occupied = fillGridFromStandouts(withStar, [
      {
        athleteId: "4066354",
        name: "Payton Pritchard",
        teamId: "BOS",
        badge: "32 PTS",
        flags: [],
        line: "32 PTS",
        score: 32,
        game: {
          eventId: "1",
          gameDate: "2026-11-28",
          teamId: "BOS",
          opponentId: "NYK",
          opponentAbbrev: "NYK",
          result: "W",
          playerScore: "110",
          opponentScore: "100",
          resultLine: "W",
          dateLabel: "Nov 28",
          stats: {
            pts: "32",
            reb: "8",
            ast: "11",
            stl: "1",
            blk: "1",
            fg: "12-20",
            three: "2-6",
            tov: "3",
            min: "34",
          },
        },
      },
    ]);
    expect(occupied.cells[0]?.playerId).toBe(first.playerId);
    expect(occupied.cells[1]?.playerId).toBeNull();
  });

  it("puts the BALLACADEMY wordmark above the title by default", () => {
    const draft = defaultGridDraft("quad");
    expect(draft.showBrand).toBe(true);
    expect(draft.brand).toBe(GRID_BRAND_DEFAULT);
    const stack = gridHeaderStack(draft);
    expect(stack.brand).not.toBeNull();
    expect(stack.title).not.toBeNull();
    expect(stack.brand!.y).toBeLessThan(stack.title!.y);
  });

  it("keeps the title plate when the wordmark is turned off", () => {
    const stack = gridHeaderStack({
      ...defaultGridDraft("scratch"),
      showBrand: false,
    });
    expect(stack.brand).toBeNull();
    expect(stack.title).not.toBeNull();
  });

  it("fills a blank person so a custom photo and name can be posted", () => {
    const filled = fillGridCellFromPlayer(emptyGridCell(), "blank-custom1");
    expect(filled.playerId).toBe("blank-custom1");
    expect(filled.photoSrc).toBe("");
    expect(filled.nameLabel).toBe("");
  });

  it("keeps team marks on a custom photo so logos can sit next to the name", () => {
    const picked = fillGridCellFromPlayer(emptyGridCell(), "coach-592");
    const custom = {
      ...picked,
      photoSrc: "data:image/png;base64,abc",
      customPhoto: true,
    };
    expect(custom.playerId).toBe("coach-592");
    expect(custom.customPhoto).toBe(true);
    expect(getPlayer(custom.playerId)?.team).toBe("BKN");
  });

  it("fills a coach and keeps extra caption lines under the name", () => {
    const withLine = { ...emptyGridCell(), lines: ["Last night"] };
    const filled = fillGridCellFromPlayer(withLine, "coach-BOS");
    expect(filled.playerId).toBe("coach-BOS");
    expect(filled.photoSrc).toBeTruthy();
    expect(filled.lines).toEqual(["Last night"]);
    expect(filled.nameLabel).toBe("");
  });

  it("restores the wordmark on older drafts that omit brand fields", () => {
    const draft = normalizeGridDraft({ title: "Four", cells: [] }, "quad");
    expect(draft.showBrand).toBe(true);
    expect(draft.brand).toBe(GRID_BRAND_DEFAULT);
    expect(draft.cells[0]?.lines).toEqual([]);
  });
});
