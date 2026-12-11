import { describe, expect, it } from "vitest";
import { GRAPHIC_HEIGHT, GRAPHIC_WIDTH } from "../standingsComposer/rankingState";
import { composerBaClearance } from "../instagramComposer/composerBaMark";
import { getTeam, NBA_TEAMS } from "../standingsComposer/teams";
import {
  LC_NAME_H,
  LC_NUM_H,
  LC_PLATE_H,
  LC_SUB_GAP,
  LC_SUB_LINE,
  LC_TITLE_CLEAR,
  lineupCompareCardRect,
  lineupCompareHeaderHeight,
  lineupCompareLayout,
  lineupComparePlateTypeLayout,
} from "./lineupCompareLayout";
import {
  applyLineupComparePlayer,
  defaultLineupCompareDraft,
  DEFAULT_LINEUP_COMPARE_TITLE,
  fillLineupCompareSide,
  jerseyNumberForPlayer,
  jerseyWordmark,
  lineupCompareDisplayedKicker,
  lineupCompareContrastRatio,
  lineupCompareFittedLastName,
  lineupCompareFitSubtitle,
  lineupComparePlateColors,
  lineupCompareTitleLines,
  setLineupCompareSideTeam,
  teamCityName,
} from "./lineupCompareState";
import type { TierPlayer } from "../tierListComposer/nbaActivePlayers";

const player = (
  id: string,
  name: string,
  team: string,
): TierPlayer => ({
  id,
  name,
  team,
  headshotUrl: `https://example.test/${id}.png`,
  age: 25,
  heightInches: 78,
  displayHeight: "6-6",
  position: "G",
  positionGroup: "G",
  division: "Atlantic",
  conference: "East",
  draftYear: 2018,
  draftRound: 1,
  draftPick: 1,
  country: "USA",
  experienceYears: 6,
  allStar: false,
  ppg: 20,
});

describe("lineup compare", () => {
  it("defaults an empty 4:5 two-by-five board with Andrew’s question", () => {
    const draft = defaultLineupCompareDraft();
    expect(draft.title).toBe(DEFAULT_LINEUP_COMPARE_TITLE);
    expect(draft.accent).toBe("FIVE");
    expect(draft.sides).toHaveLength(2);
    expect(draft.sides[0]!.slots).toHaveLength(5);
    expect(draft.sides[1]!.slots).toHaveLength(5);
    expect(
      draft.sides.every((side) =>
        side.slots.every((slot) => !slot.photoSrc && slot.playerId === null),
      ),
    ).toBe(true);
    expect(GRAPHIC_WIDTH / GRAPHIC_HEIGHT).toBeCloseTo(0.8);
  });

  it("keeps jersey wordmarks short: NEW YORK and SPURS", () => {
    expect(teamCityName(getTeam("NYK")!).toUpperCase()).toBe("NEW YORK");
    expect(jerseyWordmark(getTeam("NYK")!)).toBe("NEW YORK");
    expect(jerseyWordmark(getTeam("SAS")!)).toBe("SPURS");
  });

  it("sets a side’s team without clearing the five", () => {
    let draft = defaultLineupCompareDraft();
    draft = applyLineupComparePlayer(
      draft,
      0,
      0,
      player("brunson", "Jalen Brunson", "NYK"),
      false,
    );
    expect(draft.sides[0]!.teamId).toBe("NYK");
    expect(draft.sides[0]!.slots[0]!.lastName).toBe("Brunson");
    draft = setLineupCompareSideTeam(draft, 0, "SAS");
    expect(draft.sides[0]!.teamId).toBe("SAS");
    expect(draft.sides[0]!.kicker).toBe("SPURS STARTING FIVE");
    expect(draft.sides[0]!.wordmark).toBe("SPURS");
    expect(draft.sides[0]!.slots[0]!.playerId).toBe("brunson");
    expect(draft.sides[0]!.slots[0]!.lastName).toBe("Brunson");
    expect(draft.sides[0]!.slots[0]!.number).toBe("11");
  });

  it("looks up real jersey numbers instead of hashing ESPN ids", () => {
    expect(
      jerseyNumberForPlayer({ name: "Jalen Brunson", team: "NYK" }, "NYK"),
    ).toBe("11");
    expect(
      jerseyNumberForPlayer({ name: "Victor Wembanyama", team: "SAS" }, "SAS"),
    ).toBe("1");
  });

  it("does not rewrite the question title when filling starters", () => {
    let draft = setLineupCompareSideTeam(defaultLineupCompareDraft(), 0, "NYK");
    const title = draft.title;
    draft = fillLineupCompareSide(draft, 0, []);
    expect(draft.title).toBe(title);
    expect(draft.title).toContain("BEST-OF-7");
  });

  it("insets the title from the circled BA", () => {
    const layout = lineupCompareLayout(GRAPHIC_HEIGHT);
    expect(LC_TITLE_CLEAR).toBe(composerBaClearance());
    expect(layout.title.x).toBe(composerBaClearance());
    expect(layout.title.x + layout.title.w).toBeLessThanOrEqual(
      GRAPHIC_WIDTH - composerBaClearance() + 1,
    );
    const card = lineupCompareCardRect(layout, 0, 0);
    expect(card.w).toBeGreaterThan(100);
    expect(card.h).toBeGreaterThan(card.w);
    expect(layout.header.h).toBe(lineupCompareHeaderHeight(2));
    expect(layout.header.h).toBeLessThan(240);
  });

  it("keeps typed title spaces and wraps on words", () => {
    const title = "DOES ATLANTA HAVE THE OKC CHAMPIONSHIP RECIPE?";
    const lines = lineupCompareTitleLines(title, 18);
    expect(lines.join(" ")).toContain("DOES ATLANTA");
    expect(lines.join("")).not.toContain("DOESATLANTA");
    expect(lines.every((line) => !line.includes("DOESATLANTA"))).toBe(true);
    expect(lines.length).toBeGreaterThanOrEqual(2);
  });

  it("gives each side its own team kicker and unique players", () => {
    let draft = setLineupCompareSideTeam(defaultLineupCompareDraft(), 0, "ATL");
    draft = setLineupCompareSideTeam(draft, 1, "OKC");
    expect(lineupCompareDisplayedKicker(draft.sides[0]!)).toBe(
      "HAWKS STARTING FIVE",
    );
    expect(lineupCompareDisplayedKicker(draft.sides[1]!)).toBe(
      "THUNDER STARTING FIVE",
    );
    draft = applyLineupComparePlayer(
      draft,
      0,
      2,
      player("dort", "Luguentz Dort", "OKC"),
      false,
    );
    draft = applyLineupComparePlayer(
      draft,
      1,
      2,
      player("dort", "Luguentz Dort", "OKC"),
      false,
    );
    expect(draft.sides[0]!.slots[2]!.playerId).toBeNull();
    expect(draft.sides[1]!.slots[2]!.playerId).toBe("dort");
  });

  it("fits long last names and long subtitles", () => {
    expect(
      lineupCompareFittedLastName("Gilgeous-Alexander", 220).length,
    ).toBeLessThan("GILGEOUS-ALEXANDER".length);
    expect(lineupCompareFittedLastName("Gilgeous-Alexander", 220)).toMatch(
      /GILGEOUS|G\.-ALEXANDER/,
    );
    const sub = lineupCompareFitSubtitle(
      "DEFENSIVE, SHOOTING, NON-REBOUNDING CENTER",
      220,
    );
    expect(sub.lines.join(" ").toUpperCase()).toContain("NON-REBOUNDING");
    expect(sub.lines.length).toBe(2);
    expect(sub.size).toBeGreaterThanOrEqual(10);
    expect(sub.size).toBeLessThanOrEqual(13);
    const last = lineupCompareFitSubtitle("DEFENSIVE, SHOOTING CENTER", 220);
    expect(last.lines.length).toBe(2);
    expect(last.lines.join(" ").toUpperCase()).toContain("CENTER");
    expect(last.lines[0]!.toUpperCase()).not.toContain("CENTER");
    last.lines.forEach((line) => {
      expect(line.toUpperCase().length).toBeLessThan(
        "DEFENSIVE, SHOOTING CENTER".length,
      );
    });
  });

  it("shares one plate type stack so 1-line and 2-line subs center the same way", () => {
    const one = lineupComparePlateTypeLayout(LC_PLATE_H, 1, 13);
    const two = lineupComparePlateTypeLayout(LC_PLATE_H, 2, 13);
    expect(two.stack).toBe(
      LC_NUM_H + LC_NAME_H + LC_SUB_GAP + 2 * 13 * LC_SUB_LINE,
    );
    expect(two.stack).toBeGreaterThan(one.stack);
    expect(one.start).toBeGreaterThan(two.start);
    expect(one.numberY).toBeGreaterThan(two.numberY);
    expect(one.nameY - one.numberY).toBe(two.nameY - two.numberY);
  });

  it("uses one dark/light subtitle treatment with readable plate contrast", () => {
    const gray = (hex: string) => {
      const raw = hex.replace("#", "");
      const n = Number.parseInt(raw, 16);
      return {
        r: (n >> 16) & 255,
        g: (n >> 8) & 255,
        b: n & 255,
      };
    };
    const hawks = lineupComparePlateColors("ATL");
    const thunder = lineupComparePlateColors("OKC");
    expect(hawks.fill.toLowerCase()).toBe("#c1d32f");
    expect(hawks.ink.toLowerCase()).toBe("#111111");
    expect(thunder.ink.toLowerCase()).toBe("#111111");
    expect(hawks.sub.toLowerCase()).toBe("#3a3a3a");
    expect(thunder.sub.toLowerCase()).toBe("#111111");
    expect(lineupCompareContrastRatio(hawks.fill, hawks.ink)).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(lineupCompareContrastRatio(hawks.fill, hawks.sub)).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(lineupCompareContrastRatio(thunder.fill, thunder.ink)).toBeGreaterThan(
      lineupCompareContrastRatio(thunder.fill, "#ffffff"),
    );
    expect(lineupCompareContrastRatio(thunder.fill, thunder.sub)).toBeGreaterThanOrEqual(
      4.5,
    );
    for (const team of NBA_TEAMS) {
      const plate = lineupComparePlateColors(team.id);
      const ink = plate.ink.toLowerCase();
      const sub = gray(plate.sub);
      expect(["#111111", "#ffffff"]).toContain(ink);
      expect(sub.r).toBe(sub.g);
      expect(sub.g).toBe(sub.b);
      expect(lineupCompareContrastRatio(plate.fill, plate.ink)).toBeGreaterThanOrEqual(
        lineupCompareContrastRatio(
          plate.fill,
          ink === "#111111" ? "#ffffff" : "#111111",
        ),
      );
    }
  });
});
