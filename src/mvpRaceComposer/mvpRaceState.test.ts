import { describe, expect, it } from "vitest";
import { GRAPHIC_HEIGHT, GRAPHIC_WIDTH } from "../standingsComposer/rankingState";
import { composerBaClearance } from "../instagramComposer/composerBaMark";
import {
  MR_DATE_H,
  MR_DATE_STACK_GAP,
  MR_FIELD,
  MR_HEADER,
  MR_INK_DARK,
  MR_PAD_BOTTOM,
  MR_RADIUS,
  MR_RANK_GOLD,
  MR_TITLE_CLEAR,
  MR_TITLE_DATE_GAP,
  MR_TITLE_H,
  MR_TITLE_Y,
  mvpRaceLayout,
  mvpRaceRankSize,
  mvpRaceRowParts,
  mvpRaceRowRect,
} from "./mvpRaceLayout";
import {
  applyMvpRacePlayerToDraft,
  DEFAULT_MVP_RACE_ACCENT,
  DEFAULT_MVP_RACE_PAN,
  DEFAULT_MVP_RACE_TITLE,
  defaultMvpRaceDraft,
  formatMvpRaceDate,
  formatMvpRaceRecord,
  formatMvpRaceStat,
  MR_ROW_DEFAULT,
  MR_ROW_MAX,
  mvpRaceAccentParts,
  mvpRaceLastFit,
  mvpRaceLastLines,
  mvpRaceLastMaxEm,
  mvpRacePillParts,
  mvpRacePlateInk,
  mvpRaceRowFills,
  mvpRaceStatsFromRoster,
  mvpRaceTitleLines,
  parseMvpRaceRowCount,
  resizeMvpRaceRows,
  setMvpRaceRowTeam,
} from "./mvpRaceState";
import type { TierPlayer } from "../tierListComposer/nbaActivePlayers";

const player = (id: string, name: string, team: string): TierPlayer => ({
  id,
  name,
  team,
  headshotUrl: `https://example.test/${id}.png`,
  age: 25,
  heightInches: 78,
  displayHeight: "6-6",
  position: "F",
  positionGroup: "F",
  division: "Southwest",
  conference: "West",
  draftYear: 2023,
  draftRound: 1,
  draftPick: 1,
  country: "France",
  experienceYears: 3,
  allStar: true,
  ppg: 24,
});

describe("MVP race", () => {
  it("defaults a 4:5 board with three empty rows and today’s date", () => {
    const draft = defaultMvpRaceDraft();
    expect(draft.title).toBe(DEFAULT_MVP_RACE_TITLE);
    expect(draft.accent).toBe(DEFAULT_MVP_RACE_ACCENT);
    expect(draft.kicker).toBe("");
    expect(draft.rows).toHaveLength(MR_ROW_DEFAULT);
    expect(
      draft.rows.every((row) => !row.photoSrc && row.playerId === null),
    ).toBe(true);
    expect(draft.date).toMatch(/^[A-Z]+ \d{1,2}, \d{4}$/);
    expect(formatMvpRaceDate("2026-12-11")).toBe("DECEMBER 11, 2026");
    expect(GRAPHIC_WIDTH / GRAPHIC_HEIGHT).toBeCloseTo(0.8);
  });

  it("keeps the title inset from the circled BA", () => {
    const layout = mvpRaceLayout(3, GRAPHIC_HEIGHT);
    expect(layout.title.x).toBe(MR_TITLE_CLEAR);
    expect(layout.title.x).toBe(composerBaClearance());
    expect(layout.header.h).toBe(MR_HEADER);
    expect(layout.title.x + layout.title.w).toBe(GRAPHIC_WIDTH - MR_TITLE_CLEAR);
  });

  it("stacks title, small-caps date line, and rows with a short header", () => {
    const layout = mvpRaceLayout(3, GRAPHIC_HEIGHT);
    expect(layout.title.y).toBe(MR_TITLE_Y);
    expect(layout.title.h).toBe(MR_TITLE_H);
    expect(layout.date.y).toBe(MR_TITLE_Y + MR_TITLE_H + MR_TITLE_DATE_GAP);
    expect(layout.date.h).toBe(MR_DATE_H);
    expect(layout.rows.y).toBe(
      layout.date.y + layout.date.h + MR_DATE_STACK_GAP,
    );
    expect(layout.header.h).toBe(layout.rows.y);
    expect(layout.header.h).toBe(MR_HEADER);
    expect(layout.header.h).toBeLessThan(160);
    expect(layout.radius).toBe(MR_RADIUS);
    expect(layout.date.y - (layout.title.y + layout.title.h)).toBe(
      MR_TITLE_DATE_GAP,
    );
    expect(layout.rows.y - (layout.date.y + layout.date.h)).toBe(
      MR_DATE_STACK_GAP,
    );
    const last = mvpRaceRowRect(layout, 2);
    expect(last.y + last.h).toBeCloseTo(GRAPHIC_HEIGHT - MR_PAD_BOTTOM);
  });

  it("pins five even rows to the bottom inset and fattens leftover into the bars", () => {
    const five = mvpRaceLayout(5, GRAPHIC_HEIGHT);
    const last = mvpRaceRowRect(five, 4);
    expect(five.rowH).toBeGreaterThan(240);
    expect(five.gap).toBe(8);
    expect(last.y + last.h).toBeCloseTo(GRAPHIC_HEIGHT - MR_PAD_BOTTOM);
    expect(mvpRaceRankSize(five.rowH, 1)).toBeGreaterThan(
      mvpRaceRankSize(five.rowH, 2),
    );
    expect(mvpRaceRankSize(five.rowH, 2)).toBe(mvpRaceRankSize(five.rowH, 5));
  });

  it("inverts ink on light plates and two-tones Suns vs Knicks", () => {
    const pacers = mvpRacePlateInk("IND");
    const thunder = mvpRacePlateInk("OKC");
    const knicks = mvpRaceRowFills("NYK");
    const suns = mvpRaceRowFills("PHX");
    expect(pacers.light).toBe(true);
    expect(pacers.rank).toBe(MR_INK_DARK);
    expect(pacers.name).toBe(MR_INK_DARK);
    expect(thunder.light).toBe(false);
    expect(thunder.rank).toBe(MR_RANK_GOLD);
    expect(knicks.to).toBe("#1d428a");
    expect(suns.to).toBe("#3a1860");
    expect(knicks.from).not.toBe(suns.from);
    expect(knicks.to).not.toBe(suns.to);
    expect(DEFAULT_MVP_RACE_PAN.y).toBe(1);
  });

  it("places one left logo, no watermark, and no stat pill on each card", () => {
    const layout = mvpRaceLayout(3, GRAPHIC_HEIGHT);
    const parts = mvpRaceRowParts(mvpRaceRowRect(layout, 0));
    expect(MR_FIELD).toBe("#0A0A0D");
    expect(MR_RANK_GOLD).toBe("#F5C542");
    expect(parts.logo.x).toBeLessThan(parts.copy.x);
    expect(parts.copy.x).toBeLessThan(parts.photo.x);
    expect(parts.photo.h).toBeCloseTo(layout.rowH);
    expect(parts.photo.y).toBeCloseTo(mvpRaceRowRect(layout, 0).y);
    expect(parts.rank.x).toBe(parts.logo.x);
    expect("pill" in parts).toBe(false);
    expect("mark" in parts).toBe(false);
  });

  it("fills leftover board height with even rows up to 10", () => {
    expect(parseMvpRaceRowCount(0)).toBe(1);
    expect(parseMvpRaceRowCount(99)).toBe(MR_ROW_MAX);
    const three = mvpRaceLayout(3, GRAPHIC_HEIGHT);
    const ten = mvpRaceLayout(10, GRAPHIC_HEIGHT);
    const last = mvpRaceRowRect(ten, 9);
    expect(three.rowH).toBeGreaterThan(ten.rowH);
    expect(last.y + last.h).toBeLessThanOrEqual(GRAPHIC_HEIGHT);
    expect(resizeMvpRaceRows(defaultMvpRaceDraft().rows, 10)).toHaveLength(10);
    expect(
      resizeMvpRaceRows(defaultMvpRaceDraft().rows, 10)
        .slice(3)
        .every((row) => !row.playerId),
    ).toBe(true);
  });

  it("paints MVP as the gold accent and keeps unique players per board", () => {
    const parts = mvpRaceAccentParts("RACE TO THE MVP", "MVP");
    expect(parts.some((part) => part.accent && part.text.toUpperCase() === "MVP")).toBe(
      true,
    );
    expect(mvpRaceTitleLines("RACE TO THE MVP").join(" ").toUpperCase()).toContain(
      "RACE TO THE",
    );
    let draft = defaultMvpRaceDraft();
    draft = applyMvpRacePlayerToDraft(
      draft,
      0,
      player("wemby", "Victor Wembanyama", "SAS"),
      false,
    );
    draft = applyMvpRacePlayerToDraft(
      draft,
      1,
      player("wemby", "Victor Wembanyama", "SAS"),
      false,
    );
    expect(draft.rows[0]!.playerId).toBeNull();
    expect(draft.rows[1]!.playerId).toBe("wemby");
    draft = setMvpRaceRowTeam(draft, 1, "LAL");
    expect(draft.rows[1]!.teamId).toBe("LAL");
    expect(draft.rows[1]!.lastName).toBe("Wembanyama");
  });

  it("shrinks GILGEOUS-ALEXANDER to one line before a hyphen stack", () => {
    const layout = mvpRaceLayout(5, GRAPHIC_HEIGHT);
    const parts = mvpRaceRowParts(mvpRaceRowRect(layout, 0), 1);
    const fitted = mvpRaceLastFit(
      "Gilgeous-Alexander",
      mvpRaceLastMaxEm(parts.copy.w, layout.rowH),
    );
    expect(fitted.lines.every((line) => !line.endsWith("-"))).toBe(true);
    expect(fitted.lines.join(" ")).toContain("GILGEOUS");
    expect(fitted.lines.join(" ")).toContain("ALEXANDER");
    expect(fitted.lines.length).toBeLessThanOrEqual(2);
    expect(fitted.sizeRatio).toBeLessThanOrEqual(1);
    const stacked = mvpRaceLastFit("Gilgeous-Alexander", 6);
    expect(stacked.lines).toEqual(["GILGEOUS", "ALEXANDER"]);
    expect(mvpRaceLastLines("Gilgeous-Alexander", 6)).toEqual([
      "GILGEOUS",
      "ALEXANDER",
    ]);
    expect(formatMvpRaceStat(null)).toBe("");
    expect(formatMvpRaceStat(31.4)).toBe("31.4");
    expect(formatMvpRaceRecord(undefined)).toBe("");
    expect(formatMvpRaceRecord({ wins: 18, losses: 6 })).toBe("18-6");
    expect(
      mvpRaceStatsFromRoster(null, undefined),
    ).toEqual({ ppg: "", apg: "", rpg: "", record: "" });
    expect(mvpRacePillParts(defaultMvpRaceDraft().rows[0]!).length).toBe(0);
    let draft = defaultMvpRaceDraft();
    draft = applyMvpRacePlayerToDraft(
      draft,
      0,
      player("blank-test", "Custom Person", "OKC"),
      false,
    );
    expect(draft.rows[0]!.ppg).toBe("");
    expect(draft.rows[0]!.record).toBe("");
  });
});
