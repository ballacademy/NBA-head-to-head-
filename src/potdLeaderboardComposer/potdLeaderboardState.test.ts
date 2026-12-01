import { describe, expect, it } from "vitest";
import {
  BANNER_FILL_BASE,
  BANNER_STUD_FILL,
} from "../standingsComposer/headerTexture";
import { EXPORT_HEIGHT, EXPORT_WIDTH, GRAPHIC_WIDTH } from "../standingsComposer/rankingState";
import {
  PLB_INK,
  PLB_META_SIZE,
  PLB_HEAD_RING,
  PLB_HEAD_SIZE,
  PLB_PIP_SIZE,
  PLB_PIP_W,
  PLB_RANK_W,
  PLB_ROW_H,
  PLB_ROW_SIZE,
  PLB_TITLE_H,
  PLB_WINS_W,
  PLB_TITLE_PAD,
  PLB_TITLE_SIZE,
  LEADERBOARD_PAGE_SINGLE_CAPACITY,
  leaderboardBlankCount,
} from "./potdLeaderboardLayout";
import { applyPlayerPick, createEmptyCards } from "../playerOfTheDayComposer/playerOfTheDayState";
import { getPlayer } from "../tierListComposer/nbaActivePlayers";
import {
  addLeaderboardEntry,
  addNamedLeaderboardEntries,
  clearBlankLeaderboardEntries,
  createLeaderboardEntry,
  defaultLeaderboardDraft,
  fitLeaderboardName,
  formatWinsLabel,
  isPotdPairName,
  medalForRank,
  parseWinsInput,
  patchLeaderboardEntry,
  rankLeaderboard,
  readLeaderboardDraft,
  renameLeaderboardEntry,
  splitLeaderboardName,
  teamForLeaderboardName,
  leaderboardPageCount,
  packLeaderboardPages,
  winsForName,
  withLeaderboardPage,
  writeLeaderboardDraft,
} from "./potdLeaderboardState";

const entry = (name: string, wins: number) => {
  const row = createLeaderboardEntry(name, wins);
  return row;
};

describe("POTD leaderboard ranks", () => {
  it("keeps the Instagram 4:5 PNG size", () => {
    expect(EXPORT_WIDTH).toBe(2400);
    expect(EXPORT_HEIGHT).toBe(3000);
  });

  it("uses the Player of the Day title-box studded fill on both boxes", () => {
    expect(BANNER_FILL_BASE.toLowerCase()).toBe("#1c1c1c");
    expect(BANNER_STUD_FILL.toLowerCase()).toBe("#2a2a2a");
    expect(PLB_INK.toLowerCase()).toBe("#050505");
  });

  it("keeps leaderboard title type inside the plate with padding", () => {
    expect(PLB_TITLE_H).toBe(100);
    expect(PLB_TITLE_SIZE).toBe(54);
    expect(PLB_TITLE_PAD).toBe(14);
    expect(PLB_TITLE_SIZE + 5 + 8 + PLB_TITLE_PAD * 2).toBeLessThanOrEqual(
      PLB_TITLE_H,
    );
  });

  it("computes competition ranks and T labels from win totals", () => {
    const ranked = rankLeaderboard([
      entry("Luka Doncic", 12),
      entry("Giannis Antetokounmpo", 12),
      entry("Nikola Jokic", 11),
      entry("Joel Embiid", 10),
      entry("Damian Lillard", 7),
      entry("Shai Gilgeous-Alexander", 7),
      entry("Stephen Curry", 6),
      entry("Anthony Davis", 6),
      entry("Jayson Tatum", 6),
      entry("LeBron James", 5),
      entry("Kevin Durant", 4),
      entry("DeMar DeRozan", 4),
      entry("Donovan Mitchell", 3),
    ]);
    expect(ranked.map((row) => row.rankLabel)).toEqual([
      "T1.",
      "T1.",
      "3.",
      "4.",
      "T5.",
      "T5.",
      "T7.",
      "T7.",
      "T7.",
      "10.",
      "T11.",
      "T11.",
      "13.",
    ]);
    expect(ranked[0]!.winsLabel).toBe("(12)");
    expect(PLB_META_SIZE).toBeLessThan(PLB_ROW_SIZE);
    expect(PLB_RANK_W).toBeGreaterThanOrEqual(110);
    expect(PLB_WINS_W).toBeGreaterThanOrEqual(110);
    expect(PLB_RANK_W).toBeGreaterThan(PLB_META_SIZE * 3.2);
    expect(PLB_WINS_W).toBeGreaterThan(PLB_META_SIZE * 3.2);
    expect(ranked.map((row) => row.rank)).not.toContain(2);
    expect(ranked.every((row) => !row.name.toUpperCase().startsWith("T1"))).toBe(
      true,
    );
    expect(medalForRank(1)).toBe("gold");
    expect(medalForRank(2)).toBe("silver");
    expect(medalForRank(3)).toBe("bronze");
    expect(medalForRank(4)).toBeNull();
    expect(medalForRank(ranked[0]!.rank)).toBe("gold");
    expect(medalForRank(ranked[2]!.rank)).toBe("bronze");
  });

  it("wraps long names onto two lines instead of GILGEOUS-AL.", () => {
    expect(splitLeaderboardName("Shai Gilgeous-Alexander")).toEqual([
      "SHAI",
      "GILGEOUS-ALEXANDER",
    ]);
    const shai = fitLeaderboardName("Shai Gilgeous-Alexander");
    expect(shai.lines.join(" ")).toContain("GILGEOUS-ALEXANDER");
    expect(shai.lines.join(" ")).not.toContain("GILGEOUS-AL.");
    expect(shai.lines.length).toBe(2);
    const giannis = fitLeaderboardName("Giannis Antetokounmpo");
    expect(giannis.lines).toEqual(["GIANNIS", "ANTETOKOUNMPO"]);
    expect(fitLeaderboardName("Luka Doncic").lines).toEqual(["LUKA DONCIC"]);
    const ranked = rankLeaderboard([entry("Shai Gilgeous-Alexander", 7)]);
    expect(ranked[0]!.displayLines[1]).toBe("GILGEOUS-ALEXANDER");
    expect(ranked[0]!.teamId).toBe("OKC");
    expect(ranked[0]!.headshotUrl).toContain("4278073");
    expect(teamForLeaderboardName("Luka Doncic")).toBe("LAL");
    expect(isPotdPairName("Luka Doncic", ["LUKA DONCIC"])).toBe(true);
    expect(isPotdPairName("LeBron James", ["LUKA DONCIC"])).toBe(false);
  });

  it("resolves a team pip for last names with Jr/Sr and unique clubs", () => {
    expect(teamForLeaderboardName("Acuff")).toBe("SAC");
    expect(teamForLeaderboardName("Darius Acuff")).toBe("SAC");
    expect(teamForLeaderboardName("Darius Acuff Jr.")).toBe("SAC");
    expect(teamForLeaderboardName("Darius Acuff Jr")).toBe("SAC");
    expect(teamForLeaderboardName("Acuff Jr")).toBe("SAC");
    const acuff = rankLeaderboard([entry("Acuff", 3)]);
    expect(acuff[0]!.teamId).toBe("SAC");
    expect(acuff[0]!.headshotUrl).toContain("5142620");
    expect(teamForLeaderboardName("Gilgeous-Alexander")).toBe("OKC");
    expect(teamForLeaderboardName("Jalen Williams")).toBe("OKC");
    expect(teamForLeaderboardName("Williams")).toBeNull();
    expect(teamForLeaderboardName("Payton")).toBe("GSW");
    expect(teamForLeaderboardName("Gary Payton II")).toBe("GSW");
    expect(teamForLeaderboardName("Tim Hardaway Jr.")).toBe("MIA");
  });

  it("drops unnamed leftover rows without touching named wins", () => {
    const named = entry("Luka Doncic", 12);
    const leftover = createLeaderboardEntry("", 1);
    const typed = createLeaderboardEntry("", 0);
    expect(clearBlankLeaderboardEntries([named, leftover, typed])).toEqual([
      named,
    ]);
    expect(clearBlankLeaderboardEntries([named])).toEqual([named]);
    expect(clearBlankLeaderboardEntries([leftover, typed])).toEqual([]);
  });

  it("keeps real names and at most two blank hairlines, never a dummy spreadsheet", () => {
    const five = rankLeaderboard([
      entry("Luka Doncic", 12),
      entry("Nikola Jokic", 11),
      entry("Joel Embiid", 10),
      entry("Stephen Curry", 6),
      entry("LeBron James", 5),
    ]);
    const blanks = leaderboardBlankCount(five);
    expect(blanks).toBeGreaterThanOrEqual(0);
    expect(blanks).toBeLessThanOrEqual(2);
    expect(PLB_ROW_H).toBe(78);
    expect(five.length + blanks).toBeLessThanOrEqual(7);
    expect(leaderboardBlankCount([])).toBe(2);
    expect(leaderboardBlankCount([])).toBeLessThanOrEqual(2);
  });

  it("defaults team pips on and stores the toggle", () => {
    expect(defaultLeaderboardDraft().showPips).toBe(true);
    expect(PLB_HEAD_RING).toBe(4);
    expect(PLB_HEAD_SIZE).toBeGreaterThanOrEqual(56);
    expect(PLB_PIP_SIZE).toBeGreaterThanOrEqual(48);
    expect(PLB_PIP_SIZE).toBeLessThanOrEqual(PLB_PIP_W);
    expect(PLB_PIP_W).toBeLessThan(PLB_RANK_W);
    expect(PLB_PIP_W).toBeLessThan(GRAPHIC_WIDTH / 10);
  });

  it("looks up win totals for Player of the Day by name", () => {
    const entries = [entry("James Harden", 9), entry("Giannis Antetokounmpo", 12)];
    expect(winsForName("James Harden", entries)).toBe(9);
    expect(winsForName("james  harden", entries)).toBe(9);
    expect(winsForName("Giannis Antetokounmpo", entries)).toBe(12);
    expect(winsForName("LeBron James", entries)).toBe(0);
    expect(parseWinsInput("(12)")).toBe(12);
    expect(formatWinsLabel(7)).toBe("(7)");
  });

  it("fills POTD TOTAL from a passed leaderboard count", () => {
    const luka = getPlayer("3945274");
    expect(luka).toBeTruthy();
    const cards = applyPlayerPick(createEmptyCards(), 0, luka!, null, "12");
    expect(cards[0]!.total).toBe("12");
    expect(cards[0]!.lastName).toBe("Doncic");
    expect(cards[1]!.total).toBe("");
  });

  it("saves a leaderboard draft including the BA mark", () => {
    const memory: Record<string, string> = {};
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => memory[key] ?? null,
        setItem: (key: string, value: string) => {
          memory[key] = value;
        },
        removeItem: (key: string) => {
          delete memory[key];
        },
      },
    });
    const draft = defaultLeaderboardDraft();
    writeLeaderboardDraft({
      ...draft,
      entries: [entry("Luka Doncic", 12)],
      showBa: true,
      showPips: false,
    });
    const stored = readLeaderboardDraft();
    expect(stored.entries[0]!.name).toBe("Luka Doncic");
    expect(stored.entries[0]!.wins).toBe(12);
    expect(stored.showBa).toBe(true);
    expect(stored.showPips).toBe(false);
  });

  it("seeds a newly typed name at 1 win and keeps an existing total", () => {
    const blank = createLeaderboardEntry("", 0);
    const named = createLeaderboardEntry("Luka Doncic", 12);
    const first = renameLeaderboardEntry([blank], blank.id, "Caleb Wilson");
    expect(first[0]!.name).toBe("Caleb Wilson");
    expect(first[0]!.wins).toBe(1);
    const edited = renameLeaderboardEntry(
      [named],
      named.id,
      "Luka Donci",
    );
    expect(edited[0]!.name).toBe("Luka Donci");
    expect(edited[0]!.wins).toBe(12);
    const patched = patchLeaderboardEntry([blank], blank.id, {
      name: "Jalen Brunson",
    });
    expect(patched[0]!.wins).toBe(1);
  });

  it("defaults Add player to 1 win and pages unnamed overflow onto page 2", () => {
    const blank = addLeaderboardEntry([]);
    expect(blank).toHaveLength(1);
    expect(blank[0]!.name).toBe("");
    expect(blank[0]!.wins).toBe(1);
    expect(formatWinsLabel(blank[0]!.wins)).toBe("(1)");

    const names = Array.from({ length: 15 }, (_, index) => `Player ${index + 1}`);
    const fullPage = names.map((name, index) => entry(name, names.length - index));
    expect(leaderboardPageCount(fullPage)).toBe(1);
    const overflow = addLeaderboardEntry(fullPage);
    expect(overflow.at(-1)!.wins).toBe(1);
    const pages = packLeaderboardPages(overflow);
    expect(pages).toHaveLength(2);
    expect(pages[0]).toHaveLength(15);
    expect(pages[1]).toHaveLength(1);
    expect(pages[1]![0]!.name).toBe("");
    expect(pages[1]![0]!.wins).toBe(1);
    expect(pages[1]![0]!.winsLabel).toBe("(1)");
    expect(leaderboardPageCount(overflow)).toBe(2);
  });

  it("packs 4:5 page 1 then continues ranks on page 2 without inventing names", () => {
    expect(LEADERBOARD_PAGE_SINGLE_CAPACITY).toBe(15);
    const names = [
      "Luka Doncic",
      "Nikola Jokic",
      "Joel Embiid",
      "Stephen Curry",
      "LeBron James",
      "Kevin Durant",
      "Jayson Tatum",
      "Anthony Davis",
      "Damian Lillard",
      "Kawhi Leonard",
      "James Harden",
      "Kyrie Irving",
      "Paul George",
      "Jimmy Butler",
      "Devin Booker",
      "Jaylen Brown",
      "Bam Adebayo",
    ];
    const entries = names.map((name, index) =>
      entry(name, names.length - index),
    );
    const pages = packLeaderboardPages(entries);
    expect(pages).toHaveLength(2);
    expect(pages[0]).toHaveLength(15);
    expect(pages[1]).toHaveLength(2);
    expect(pages[0]!.at(-1)!.name).toBe("Devin Booker");
    expect(pages[1]![0]!.name).toBe("Jaylen Brown");
    expect(pages[1]![0]!.rankLabel).toBe("16.");
    expect(pages[1]![1]!.rankLabel).toBe("17.");
    expect(leaderboardPageCount([])).toBe(1);
    expect(packLeaderboardPages([])).toEqual([]);
    expect(withLeaderboardPage("potd-leaderboard.png", 0, 1)).toBe(
      "potd-leaderboard.png",
    );
    expect(withLeaderboardPage("potd-leaderboard.png", 0, 2)).toBe(
      "potd-leaderboard-1.png",
    );
    expect(withLeaderboardPage("potd-leaderboard.png", 1, 2)).toBe(
      "potd-leaderboard-2.png",
    );
  });

  it("does not add a second 1 when Add both already created the row", () => {
    const memory: Record<string, string> = {};
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => memory[key] ?? null,
        setItem: (key: string, value: string) => {
          memory[key] = value;
        },
        removeItem: (key: string) => {
          delete memory[key];
        },
      },
    });
    writeLeaderboardDraft(defaultLeaderboardDraft());
    const added = addNamedLeaderboardEntries([
      "Luka Doncic",
      "Giannis Antetokounmpo",
      "Luka Doncic",
    ]);
    expect(added.map((row) => `${row.name}:${row.wins}`)).toEqual([
      "Luka Doncic:1",
      "Giannis Antetokounmpo:1",
    ]);
    const blank = createLeaderboardEntry("", 0);
    const withBlank = [...added, blank];
    const skipped = renameLeaderboardEntry(
      withBlank,
      blank.id,
      "Luka Doncic",
    );
    expect(skipped).toEqual(withBlank);
    expect(skipped.filter((row) => row.name === "Luka Doncic")).toHaveLength(1);
    expect(winsForName("Luka Doncic", skipped)).toBe(1);
  });
});
