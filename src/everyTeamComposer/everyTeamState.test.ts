import { afterEach, describe, expect, it } from "vitest";
import { NBA_TEAMS } from "../standingsComposer/teams";
import {
  EVERY_TEAM_CITY,
  EVERY_TEAM_COUNT,
  EVERY_TEAM_ORDER,
  assignEveryTeamSeat,
  assignPlayer,
  assignPlayerToTeam,
  autoFillEveryTeamSlots,
  autoSortMetricLabel,
  autoSortRankedOrder,
  boxScoreMetricValue,
  fillEveryTeamFromRange,
  fillEveryTeamPartnersFromNight,
  fillEveryTeamPartnersFromRange,
  liveCountingFromRangeRows,
  rankedMetricValues,
  clearEveryTeamSlot,
  createDefaultRankedOrder,
  createEmptyEveryTeamSlots,
  displayedTeams,
  exportEveryTeamFilename,
  fillEveryTeamFromNight,
  isEveryTeamDraft,
  isEveryTeamSlots,
  nextEmptyEveryTeamSlot,
  normalizeRankedOrder,
  pruneSlotsToSeasons,
  slotIndexForTeam,
  splitEveryTeamTitle,
  insertRankedOrder,
  swapRankedOrder,
  teamAtSlot,
  usedEveryTeamLabels,
} from "./everyTeamState";
import catalog from "../../data/every-team-historical-rosters.json";
import espnRegular from "../../data/nba-espn-regular-season-averages.json";
import {
  ESPN_REGULAR_AVERAGES_SEASON,
  EVERY_TEAM_STAT_METRICS,
  formatEveryTeamCellStat,
  formatRosterStat,
  clearLiveCountingStats,
  getRosterPlayer,
  hydrateEveryTeamRosters,
  hydrateLiveSeasonAverages,
  listRosterPlayers,
  matchingTeamIds,
  EVERY_TEAM_LEADER_GP_FRACTION,
  EVERY_TEAM_SHOOTING_MINUTES,
  everyTeamCurrentSeason,
  everyTeamLeaderMinGp,
  everyTeamLeaderMinMinutes,
  everyTeamQualifiesForLeader,
  pickSeasonLeader,
  playerMatchesEveryTeamPosition,
  playerRowForSeason,
  playerStatValue,
  regularCountingForPlayer,
  rosterAsTierPlayers,
  rosterStatValue,
  seasonForTeam,
  setCellSeason,
  statsSeasonFor,
  teamLogoSrc,
  teamStatValue,
} from "./historicalRosters";
import { sortPlayers } from "../tierListComposer/nbaActivePlayers";

hydrateEveryTeamRosters(
  catalog as unknown as Parameters<typeof hydrateEveryTeamRosters>[0],
);

afterEach(() => {
  clearLiveCountingStats();
});
import {
  FIELD_TEXTURE_SRC,
  HEADER_TEXTURE_SRC,
} from "../standingsComposer/headerTexture";
import {
  ET_JAZZ_LOGO_ALPHA,
  ET_JAZZ_LOGO_BRIGHTNESS,
  ET_LOGO_ALPHA,
  ET_RANK_BADGE_H,
  ET_RANK_SIZE,
  everyTeamCellRect,
  everyTeamGrid,
  everyTeamLogoBackdrop,
} from "./everyTeamLayout";

const EXPECTED_CITIES = [
  "Atlanta",
  "Boston",
  "Brooklyn",
  "Charlotte",
  "Chicago",
  "Cleveland",
  "Dallas",
  "Denver",
  "Detroit",
  "Golden State",
  "Houston",
  "Indiana",
  "LA Clippers",
  "Los Angeles Lakers",
  "Memphis",
  "Miami",
  "Milwaukee",
  "Minnesota",
  "New Orleans",
  "New York",
  "Oklahoma City",
  "Orlando",
  "Philadelphia",
  "Phoenix",
  "Portland",
  "Sacramento",
  "San Antonio",
  "Toronto",
  "Utah",
  "Washington",
];

describe("every-team order and slots", () => {
  it("places all 30 clubs in alphabetical city order, including the Knicks", () => {
    expect(EVERY_TEAM_COUNT).toBe(30);
    expect(EVERY_TEAM_ORDER).toHaveLength(30);
    expect(NBA_TEAMS).toHaveLength(30);
    expect(EVERY_TEAM_ORDER.map((team) => EVERY_TEAM_CITY[team.id])).toEqual(
      EXPECTED_CITIES,
    );
    expect(teamAtSlot(19)?.id).toBe("NYK");
    expect(teamAtSlot(12)?.id).toBe("LAC");
    expect(teamAtSlot(13)?.id).toBe("LAL");
    expect(new Set(EVERY_TEAM_ORDER.map((team) => team.id)).size).toBe(30);
  });

  it("assigns and clears a player on a fixed team slot", () => {
    const empty = createEmptyEveryTeamSlots();
    expect(isEveryTeamSlots(empty)).toBe(true);
    expect(empty.every((slot) => slot === null)).toBe(true);
    const filled = assignPlayer(empty, 13, "3945274");
    expect(filled[13]).toBe("3945274");
    expect(assignPlayer(filled, 0, "3945274")[13]).toBeNull();
    expect(assignPlayer(filled, 0, "3945274")[0]).toBe("3945274");
    expect(clearEveryTeamSlot(filled, 13)[13]).toBeNull();
  });

  it("pins a second player on the same franchise for duo cells", () => {
    const empty = createEmptyEveryTeamSlots();
    const first = assignEveryTeamSeat(empty, empty, "LAL", "1966", "a");
    const duo = assignEveryTeamSeat(first.slots, first.partners, "LAL", "3945274", "b");
    expect(duo.slots[slotIndexForTeam("LAL")]).toBe("1966");
    expect(duo.partners[slotIndexForTeam("LAL")]).toBe("3945274");
    const moved = assignEveryTeamSeat(duo.slots, duo.partners, "LAL", "1966", "b");
    expect(moved.slots[slotIndexForTeam("LAL")]).toBeNull();
    expect(moved.partners[slotIndexForTeam("LAL")]).toBe("1966");
  });

  it("splits titles into two balanced lines and names the PNG", () => {
    const lines = splitEveryTeamTitle(
      "MOST DISAPPOINTING PLAYER ON EVERY NBA TEAM",
    );
    expect(lines).toHaveLength(2);
    expect(`${lines[0]} ${lines[1]}`).toBe(
      "MOST DISAPPOINTING PLAYER ON EVERY NBA TEAM",
    );
    expect(splitEveryTeamTitle("BEST PLAYER")).toEqual(["BEST", "PLAYER"]);
    expect(exportEveryTeamFilename("MOST DISAPPOINTING PLAYER ON EVERY NBA TEAM")).toBe(
      "most-disappointing-player-on-every-nba-team.png",
    );
    const empty = createEmptyEveryTeamSlots();
    empty[0] = "1";
    empty[2] = "2";
    expect(nextEmptyEveryTeamSlot(empty, 0)).toBe(1);
    expect(nextEmptyEveryTeamSlot(empty, 1)).toBe(3);
    expect(usedEveryTeamLabels(empty, 0)["1"]).toBe("This slot");
    expect(usedEveryTeamLabels(empty, 0)["2"]).toBe(teamAtSlot(2)?.id);
  });

  it("lays out a 5×6 square grid", () => {
    const grid = everyTeamGrid(1);
    expect(grid.cols * grid.rows).toBe(30);
    expect(grid.cell).toBeGreaterThan(160);
    expect(ET_RANK_SIZE).toBeLessThan(22);
    expect(ET_RANK_BADGE_H).toBeLessThan(grid.cell * 0.22);
    const first = everyTeamCellRect(0, grid);
    const second = everyTeamCellRect(1, grid);
    const sixth = everyTeamCellRect(5, grid);
    expect(second.x).toBe(first.x + grid.cell + grid.gap);
    expect(sixth.y).toBe(first.y + grid.cell + grid.gap);
    expect(first.size).toBe(grid.cell);
  });

  it("uses the stacked metal as the true board field", () => {
    expect(FIELD_TEXTURE_SRC).toBe("/composer-background-texture.png");
    expect(HEADER_TEXTURE_SRC).toBe(FIELD_TEXTURE_SRC);
  });

  it("keeps unranked alphabetical and swaps ranked order without moving numbers", () => {
    const order = createDefaultRankedOrder();
    expect(order[0]).toBe("ATL");
    expect(displayedTeams(false)[0]?.id).toBe("ATL");
    expect(displayedTeams(false)[19]?.id).toBe("NYK");
    const swapped = swapRankedOrder(order, 0, 19);
    expect(swapped[0]).toBe("NYK");
    expect(swapped[19]).toBe("ATL");
    expect(displayedTeams(true, swapped)[0]?.id).toBe("NYK");
    expect(displayedTeams(true, swapped)[19]?.id).toBe("ATL");
    expect(displayedTeams(false, swapped)[0]?.id).toBe("ATL");
    const eastFirst = displayedTeams(false, undefined, "conference");
    expect(eastFirst[0]?.conference).toBe("East");
    expect(eastFirst[15]?.conference).toBe("West");
    const byDiv = displayedTeams(false, undefined, "division");
    expect(byDiv).toHaveLength(30);
    const slots = assignPlayerToTeam(createEmptyEveryTeamSlots(), "NYK", "1966");
    expect(slots[19]).toBe("1966");
    expect(assignPlayerToTeam(slots, "ATL", "1966")[19]).toBeNull();
    expect(normalizeRankedOrder(["NYK", "LAL", "NYK", "NOPE"])[0]).toBe("NYK");
    expect(normalizeRankedOrder(["NYK"]).length).toBe(30);
    expect(
      isEveryTeamDraft({
        brand: "BALLACADEMY",
        title: "EVERY TEAM",
        slots: createEmptyEveryTeamSlots(),
      }),
    ).toBe(true);
    const empty = createEmptyEveryTeamSlots();
    empty[19] = "1966";
    expect(nextEmptyEveryTeamSlot(empty, 0, true, swapped)).toBe(1);
    expect(slotIndexForTeam("NYK")).toBe(19);
    expect(swapRankedOrder(order, 3, 3)).toEqual(order);
    const up = insertRankedOrder(order, 7, 2);
    expect(up[2]).toBe(order[7]);
    expect(up[3]).toBe(order[2]);
    expect(up[7]).toBe(order[6]);
    expect(up[8]).toBe(order[8]);
    const down = insertRankedOrder(order, 2, 7);
    expect(down[7]).toBe(order[2]);
    expect(down[2]).toBe(order[3]);
    expect(insertRankedOrder(order, 4, 4)).toEqual(order);
  });

  it("keeps 2012-13 OKC on ESPN starter PG–C then backups, with real season stats", () => {
    const okc = listRosterPlayers("OKC", "2012-13");
    expect(okc[0]).toMatchObject({
      name: "Russell Westbrook",
      position: "PG",
      depth: 1,
      pts: 23.2,
    });
    expect(okc.slice(0, 5).map((player) => `${player.depth}${player.position}`)).toEqual(
      ["1PG", "1SG", "1SF", "1PF", "1C"],
    );
    expect(okc.slice(0, 5).map((player) => player.name)).toEqual([
      "Russell Westbrook",
      "Thabo Sefolosha",
      "Kevin Durant",
      "Serge Ibaka",
      "Kendrick Perkins",
    ]);
    expect(okc[5]?.depth).toBe(2);
    expect(okc[5]?.position).toBe("PG");
    const durant = okc.find((player) => player.name === "Kevin Durant");
    expect(rosterStatValue(durant ?? null, "pra")).toBe(40.6);
    expect(
      sortPlayers(rosterAsTierPlayers("OKC", "2012-13"), "depth")
        .slice(0, 5)
        .map((player) => player.name),
    ).toEqual([
      "Russell Westbrook",
      "Thabo Sefolosha",
      "Kevin Durant",
      "Serge Ibaka",
      "Kendrick Perkins",
    ]);
  });

  it("uses SuperSonics for 2001-02 OKC and marks Charlotte 2002-03 missing", () => {
    const sonics = listRosterPlayers("OKC", "2001-02");
    expect(sonics.some((player) => player.name === "Gary Payton")).toBe(true);
    expect(sonics[0]?.position).toBe("PG");
    expect(listRosterPlayers("CHA", "2002-03")).toEqual([]);
    expect(listRosterPlayers("NOP", "2001-02")).toEqual([]);
    expect(listRosterPlayers("CHA", "2001-02").some((player) => player.name === "Baron Davis")).toBe(
      true,
    );
  });

  it("prunes players who are not on a cell’s season roster", () => {
    const westbrook =
      listRosterPlayers("OKC", "2012-13").find((player) => player.name === "Russell Westbrook")
        ?.id ?? "";
    const slots = assignPlayerToTeam(createEmptyEveryTeamSlots(), "OKC", westbrook);
    expect(pruneSlotsToSeasons(slots, "2012-13")[slotIndexForTeam("OKC")]).toBe(westbrook);
    expect(pruneSlotsToSeasons(slots, "2026-27")[slotIndexForTeam("OKC")]).toBeNull();
    const override = setCellSeason({}, "OKC", "2012-13", "2026-27");
    expect(seasonForTeam("OKC", "2026-27", override)).toBe("2012-13");
    expect(
      pruneSlotsToSeasons(slots, "2026-27", override)[slotIndexForTeam("OKC")],
    ).toBe(westbrook);
  });

  it("lists 2026-27 Knicks and Magic extras after depth units, with live averages", () => {
    const knicks = listRosterPlayers("NYK", "2026-27");
    const brown = knicks.find((player) => player.id === "4065670");
    expect(brown?.name).toBe("Bruce Brown");
    expect(brown?.depth).toBeGreaterThanOrEqual(99);
    const lastDepth = Math.max(
      ...knicks.filter((player) => player.depth < 99).map((player) => player.depth),
      0,
    );
    expect(brown?.depth).toBeGreaterThan(lastDepth);
    const depthSorted = sortPlayers(rosterAsTierPlayers("NYK", "2026-27"), "depth");
    const brownAt = depthSorted.findIndex((player) => player.id === "4065670");
    const lastSlotted = depthSorted.reduce(
      (index, player, at) => ((player.depth ?? 99) < 99 ? at : index),
      -1,
    );
    expect(brownAt).toBeGreaterThan(lastSlotted);
    const magic = listRosterPlayers("ORL", "2026-27");
    const branham = magic.find((player) => player.id === "4565201");
    expect(branham?.name).toBe("Malaki Branham");
    expect(branham?.depth).toBeGreaterThanOrEqual(99);
    const scored = knicks.filter((player) => player.pts != null).length;
    expect(scored).toBeGreaterThan(8);
    expect(rosterStatValue(knicks.find((player) => player.pts != null) ?? null, "pra")).not.toBeNull();
  });

  it("uses 2026-27 Regular ESPN stats, including Mikel Brown Jr.", () => {
    expect(ESPN_REGULAR_AVERAGES_SEASON).toBe("2026-27");
    expect(statsSeasonFor("2026-27")).toBe("2026-27");
    expect(statsSeasonFor("2026-27", "regular")).toBe("2026-27");
    expect(statsSeasonFor("2026-27", "preseason")).toBe("2026-27");
    expect(statsSeasonFor("2012-13")).toBe("2012-13");
    const sgaEspn = espnRegular.byEspnId["4278073"];
    const sgaPreseason = listRosterPlayers("OKC", "2026-27", "preseason").find(
      (player) => player.id === "4278073",
    );
    expect(sgaPreseason?.gp).not.toBe(sgaEspn.gp);
    const sga = listRosterPlayers("OKC", "2026-27").find(
      (player) => player.id === "4278073",
    );
    expect(sga?.pts).toBe(sgaEspn.pts);
    expect(sga?.pts).not.toBe(31.1);
    expect(sga?.gp).toBe(sgaEspn.gp);
    expect(sga?.min).toBe(sgaEspn.min);
    expect(sga?.tov).toBe(sgaEspn.tov);
    expect(sga?.fgPct).toBe(sgaEspn.fgPct);
    expect(rosterStatValue(sga ?? null, "points")).toBe(sgaEspn.pts);
    expect(rosterStatValue(sga ?? null, "games")).toBe(sgaEspn.gp);
    expect(rosterStatValue(sga ?? null, "minutes")).toBe(sgaEspn.min);
    expect(rosterStatValue(sga ?? null, "turnovers")).toBe(sgaEspn.tov);
    expect(rosterStatValue(sga ?? null, "fgPct")).toBe(sgaEspn.fgPct);
    const mikel = getRosterPlayer("BKN", "2026-27", "5101761");
    expect(mikel?.name).toBe("Mikel Brown Jr.");
    expect(mikel?.pts).toBe(15);
    expect(mikel?.gp).toBe(27);
    expect(regularCountingForPlayer("5101761", "2026-27")?.pts).toBe(15);
    expect(regularCountingForPlayer("6430", "2026-27")).toBeNull();
    expect(playerStatValue("4278073", "2025-26", "usgPct", "OKC")).toBeGreaterThan(
      0.2,
    );
    expect(
      playerStatValue("4278073", "2025-26", "chargesDrawn", "OKC"),
    ).toBeGreaterThan(0);
    expect(formatRosterStat(sga ?? null, "fgPct")).toBe("46.4% FG%");
    expect(pickSeasonLeader("OKC", "2026-27", "points")?.id).toBe("4278073");
    expect(pickSeasonLeader("OKC", "2025-26", "points")?.name).toBe(
      "Shai Gilgeous-Alexander",
    );
    const filled = autoFillEveryTeamSlots("2026-27", {}, "points");
    expect(filled[slotIndexForTeam("OKC")]).toBe("4278073");
    expect(filled.filter(Boolean).length).toBeGreaterThan(20);
    const night = fillEveryTeamFromNight(
      createEmptyEveryTeamSlots(),
      [
        {
          athleteId: "a",
          teamId: "SAS",
          game: { stats: { pts: "19", reb: "4", ast: "2" } },
        },
        {
          athleteId: "b",
          teamId: "SAS",
          game: { stats: { pts: "12", reb: "10", ast: "9" } },
        },
      ],
      "pra",
    );
    expect(night.filled).toBe(1);
    expect(night.slots[slotIndexForTeam("SAS")]).toBe("b");
    expect(teamLogoSrc("OKC", "2001-02", false)).toContain("OKC");
    expect(teamLogoSrc("OKC", "2001-02", true)).toContain("SEA");
    expect(teamLogoSrc("BKN", "2011-12", true)).toContain("NJN");
    expect(teamLogoSrc("OKC", "2025-26", true)).toContain("OKC");
  });

  it("auto-sorts 2026-27 starter PGs by PRA using this season’s ESPN table", () => {
    const order = createDefaultRankedOrder();
    const values = order.map((teamId) => {
      const pg = listRosterPlayers(teamId, "2026-27").find(
        (player) => player.position === "PG" && player.depth === 1,
      );
      return rosterStatValue(pg ?? null, "pra");
    });
    const scored = values.filter((value) => value != null).length;
    expect(scored).toBeGreaterThan(20);
    const result = autoSortRankedOrder(order, values);
    expect(result.ranked).toBe(scored);
    expect(result.order).not.toEqual(order);
    expect(result.order.slice(0, result.ranked)).not.toEqual(order.slice(0, result.ranked));
  });

  it("auto-sorts ranked order by PRA and keeps missing stats in original order at the bottom", () => {
    const order = ["OKC", "LAL", "MIA", "BOS"];
    const result = autoSortRankedOrder(order.concat(createDefaultRankedOrder()).slice(0, 30), [
      40.6, null, 35.1, 22.0,
    ]);
    expect(result.order.slice(0, 3)).toEqual(["OKC", "MIA", "BOS"]);
    expect(result.order[3]).toBe("LAL");
    expect(result.ranked).toBe(3);
    expect(result.held).toBe(27);
    const unchanged = autoSortRankedOrder(createDefaultRankedOrder(), Array(30).fill(null));
    expect(unchanged.order).toEqual(createDefaultRankedOrder());
    expect(unchanged.ranked).toBe(0);
  });

  it("uses live ESPN counting stats instead of last year for 2026-27 leaders", () => {
    expect(getRosterPlayer("LAC", "2026-27", "3064290")?.name).toBe("Aaron Gordon");
    expect(getRosterPlayer("LAC", "2026-27", "4066648")).toBeNull();
    expect(getRosterPlayer("DEN", "2026-27", "4066648")?.name).toBe(
      "Rui Hachimura",
    );
    expect(getRosterPlayer("POR", "2026-27", "4277843")?.name).toBe("Gary Trent Jr.");
    expect(getRosterPlayer("MIL", "2026-27", "4277843")).toBeNull();
    const flemings = getRosterPlayer("ATL", "2026-27", "5149077");
    expect(flemings?.name).toBe("Kingston Flemings");
    expect(flemings?.headshotUrl).toBe(
      "https://a.espncdn.com/i/headshots/nba/players/full/5149077.png",
    );
    const castro = getRosterPlayer("ATL", "2026-27", "4684443");
    expect(castro?.headshotUrl).toContain("mens-college-basketball");
    hydrateLiveSeasonAverages({
      "4066648": {
        gp: 13,
        min: 29.2,
        pts: 14,
        reb: 6.2,
        ast: 1.5,
        stl: 0.9,
        blk: 0.2,
        tov: 1.7,
      },
    });
    expect(pickSeasonLeader("DEN", "2026-27", "rebounds")?.name).toBe(
      "Rui Hachimura",
    );
    expect(
      rosterStatValue(
        getRosterPlayer("DEN", "2026-27", "4066648"),
        "rebounds",
      ),
    ).toBe(6.2);
    expect(formatEveryTeamCellStat(getRosterPlayer("DEN", "2026-27", "4066648"), "rebounds")).toBe(
      "6.2 REB",
    );
    const jokic = getRosterPlayer("DEN", "2026-27", "3112335");
    expect(rosterStatValue(jokic, "rebounds")).toBeNull();
    expect(jokic?.gp).toBe(0);
    expect(autoFillEveryTeamSlots("2026-27", {}, "rebounds")[slotIndexForTeam("DEN")]).toBe(
      "4066648",
    );
    const ranked = autoSortRankedOrder(
      createDefaultRankedOrder(),
      rankedMetricValues(
        createDefaultRankedOrder(),
        autoFillEveryTeamSlots("2026-27", {}, "rebounds"),
        "2026-27",
        {},
        "rebounds",
      ),
    );
    expect(ranked.ranked).toBe(1);
    expect(ranked.order[0]).toBe("DEN");
  });

  it("uses 60% of team games so McDaniels fills over 4-GP Edwards", () => {
    expect(EVERY_TEAM_LEADER_GP_FRACTION).toBe(0.6);
    expect(everyTeamLeaderMinGp(19)).toBe(12);
    expect(everyTeamLeaderMinGp(82)).toBe(50);
    expect(everyTeamQualifiesForLeader({ gp: 4 }, 19)).toBe(false);
    expect(everyTeamQualifiesForLeader({ gp: 19 }, 19)).toBe(true);
    expect(everyTeamQualifiesForLeader({ gp: null })).toBe(true);
    hydrateLiveSeasonAverages({
      "4594268": {
        gp: 4,
        min: 33.8,
        pts: 33.3,
        reb: 4.8,
        ast: 3.5,
        stl: 2.0,
        blk: 0.8,
        tov: 3.5,
      },
      "4431671": {
        gp: 19,
        min: 34.0,
        pts: 19.2,
        reb: 4.5,
        ast: 2.0,
        stl: 1.0,
        blk: 1.0,
        tov: 1.5,
      },
      "4432247": {
        gp: 1,
        min: 24,
        pts: 50,
        reb: 8,
        ast: 6,
        stl: 2,
        blk: 1,
        tov: 3,
      },
    });
    expect(pickSeasonLeader("MIN", "2026-27", "points")?.id).toBe("4431671");
    expect(
      autoFillEveryTeamSlots("2026-27", {}, "points")[slotIndexForTeam("MIN")],
    ).toBe("4431671");
  });

  it("keeps ESPN shooting minutes prorated by team games", () => {
    expect(EVERY_TEAM_SHOOTING_MINUTES).toEqual({
      fgPct: 300,
      ftPct: 125,
      fg3Pct: 82,
    });
    expect(everyTeamLeaderMinMinutes(300, 82)).toBe(300);
    expect(everyTeamLeaderMinMinutes(125, 82)).toBe(125);
    expect(everyTeamLeaderMinMinutes(82, 82)).toBe(82);
    expect(everyTeamLeaderMinMinutes(300, 41)).toBe(150);
    expect(everyTeamQualifiesForLeader({ gp: 4, min: 33.8 }, 19, "points")).toBe(
      false,
    );
    expect(everyTeamQualifiesForLeader({ gp: 4, min: 33.8 }, 19, "fgPct")).toBe(
      true,
    );
    expect(everyTeamQualifiesForLeader({ gp: 1, min: 24 }, 19, "fgPct")).toBe(
      false,
    );
    expect(everyTeamQualifiesForLeader({ gp: 4, min: 20 }, 19, "ftPct")).toBe(
      true,
    );
    expect(everyTeamQualifiesForLeader({ gp: 1, min: 10 }, 19, "fg3Pct")).toBe(
      false,
    );
  });

  it("matches G/F groups and fills the same position on every team", () => {
    expect(playerMatchesEveryTeamPosition("PG", "G")).toBe(true);
    expect(playerMatchesEveryTeamPosition("C", "G")).toBe(false);
    expect(playerMatchesEveryTeamPosition("PF", "F")).toBe(true);
    const centers = autoFillEveryTeamSlots(
      "2026-27",
      {},
      "points",
      "regular",
      "per-game",
      "C",
    );
    const okc = listRosterPlayers("OKC", "2026-27").find(
      (player) => player.id === centers[slotIndexForTeam("OKC")],
    );
    expect(okc?.position).toBe("C");
    expect(centers[slotIndexForTeam("OKC")]).not.toBe("4278073");
  });

  it("uses this-season ESPN stats for 2026-27 team-switchers", () => {
    const powell = listRosterPlayers("CHI", "2026-27").find(
      (player) => player.name === "Norman Powell",
    );
    expect(powell?.pts).toBe(espnRegular.byEspnId["2595516"].pts);
    expect(powell?.pts).not.toBe(21.7);
    const giannis = listRosterPlayers("MIA", "2026-27").find((player) =>
      /Antetokounmpo/i.test(player.name),
    );
    expect(giannis?.pts).toBe(espnRegular.byEspnId["3032977"].pts);
    expect(giannis?.pts).not.toBe(27.6);
    expect(pickSeasonLeader("MIA", "2026-27", "points")?.name).toMatch(
      /Antetokounmpo/i,
    );
    expect(pickSeasonLeader("CHI", "2026-27", "points")?.name).toBe(
      "Norman Powell",
    );
  });

  it("reorders 2026-27 auto-fill by PRA, points, and STL+BLK", () => {
    const order = createDefaultRankedOrder();
    const sortFilled = (metric: "pra" | "points" | "stocks") => {
      const slots = autoFillEveryTeamSlots("2026-27", {}, metric);
      return autoSortRankedOrder(
        order,
        rankedMetricValues(order, slots, "2026-27", {}, metric),
      );
    };
    const pra = sortFilled("pra");
    const points = sortFilled("points");
    const stocks = sortFilled("stocks");
    expect(pra.ranked).toBe(30);
    expect(points.ranked).toBe(30);
    expect(stocks.ranked).toBe(30);
    expect(pra.order).not.toEqual(order);
    expect(points.order).not.toEqual(pra.order);
    expect(stocks.order).not.toEqual(points.order);
    expect(stocks.order).not.toEqual(pra.order);
  });

  it("lists every counting and percentage auto-sort metric", () => {
    expect(EVERY_TEAM_STAT_METRICS.map((item) => item.label)).toEqual([
      "PTS",
      "REB",
      "AST",
      "STL",
      "BLK",
      "TOV",
      "3PM",
      "FG%",
      "3P%",
      "FT%",
      "eFG%",
      "TS%",
      "MIN",
      "GP",
      "PRA",
      "STL+BLK",
      "PER",
      "USG%",
      "BPM",
      "VORP",
      "WS",
      "OWS",
      "DWS",
      "WS/48",
      "OBPM",
      "DBPM",
      "PACE",
      "ORtg",
      "DRtg",
      "NRtg",
      "TOV%",
      "ORB%",
      "Charges",
      "Deflections",
      "Loose balls",
      "Screen AST",
      "Contested",
      "C/S 2PT",
      "C/S 3PT",
      "Box outs",
      "Off box",
      "Def box",
      "SA PTS",
    ]);
    const durant = listRosterPlayers("OKC", "2012-13").find(
      (player) => player.name === "Kevin Durant",
    );
    expect(rosterStatValue(durant ?? null, "fgPct")).toBeNull();
    const sgaEspn = espnRegular.byEspnId["4278073"];
    expect(playerRowForSeason("4278073", "2026-27", "OKC")?.fgPct).toBe(
      sgaEspn.fgPct,
    );
    expect(rosterStatValue(playerRowForSeason("4278073", "2026-27", "OKC"), "threes")).toBe(
      sgaEspn.fg3m,
    );
    expect(pickSeasonLeader("GSW", "2026-27", "threes")?.id).toBe("3975");
  });

  it("scales counting stats to totals or per-minute without touching FG%", () => {
    const sga = listRosterPlayers("OKC", "2026-27").find(
      (player) => player.id === "4278073",
    );
    const sgaEspn = espnRegular.byEspnId["4278073"];
    expect(rosterStatValue(sga ?? null, "points")).toBe(sgaEspn.pts);
    expect(rosterStatValue(sga ?? null, "points", "totals")).toBeCloseTo(
      sgaEspn.pts * sgaEspn.gp,
    );
    expect(rosterStatValue(sga ?? null, "points", "per-minute")).toBeCloseTo(
      sgaEspn.pts / sgaEspn.min,
    );
    expect(rosterStatValue(sga ?? null, "threes", "totals")).toBeCloseTo(
      sgaEspn.fg3m * sgaEspn.gp,
    );
    expect(rosterStatValue(sga ?? null, "fgPct", "per-minute")).toBe(sgaEspn.fgPct);
    expect(formatEveryTeamCellStat(sga ?? null, "points", "per-minute")).toBe(
      `${(sgaEspn.pts / sgaEspn.min).toFixed(2)} PTS/MIN`,
    );
    expect(formatEveryTeamCellStat(sga ?? null, "points", "totals")).toBe(
      `${Math.round(sgaEspn.pts * sgaEspn.gp)} PTS`,
    );
    expect(autoSortMetricLabel("points", "per-minute")).toBe("PTS/MIN");
    expect(autoSortMetricLabel("threes", "totals")).toBe("3PM total");
    const perMin = autoFillEveryTeamSlots(
      "2026-27",
      {},
      "points",
      "regular",
      "per-minute",
    );
    const perGame = autoFillEveryTeamSlots("2026-27", {}, "points");
    expect(perMin.filter(Boolean).length).toBeGreaterThan(20);
    expect(perMin).not.toEqual(perGame);
    const threes = fillEveryTeamFromRange(
      createEmptyEveryTeamSlots(),
      [
        {
          athleteId: "low",
          teamId: "GSW",
          games: 2,
          game: {
            stats: {
              pts: "10",
              reb: "2",
              ast: "1",
              three: "1-4",
              min: "30",
            },
          },
        },
        {
          athleteId: "high",
          teamId: "GSW",
          games: 2,
          game: {
            stats: {
              pts: "8",
              reb: "1",
              ast: "2",
              three: "5-9",
              min: "28",
            },
          },
        },
      ],
      "threes",
    );
    expect(threes.slots[slotIndexForTeam("GSW")]).toBe("high");
    const skipped = fillEveryTeamFromRange(
      createEmptyEveryTeamSlots(),
      [
        {
          athleteId: "flash",
          teamId: "MIN",
          games: 1,
          game: {
            stats: { pts: "50", reb: "8", ast: "6", min: "36" },
          },
        },
        {
          athleteId: "steady",
          teamId: "MIN",
          games: 4,
          game: {
            stats: { pts: "33.3", reb: "4.8", ast: "3.5", min: "33.8" },
          },
        },
      ],
      "points",
    );
    expect(skipped.slots[slotIndexForTeam("MIN")]).toBe("steady");
    expect(
      liveCountingFromRangeRows([
        {
          athleteId: "4066648",
          teamId: "LAC",
          games: 13,
          game: {
            stats: {
              pts: "14.0",
              reb: "6.2",
              ast: "1.5",
              min: "29.2",
            },
          },
        },
      ]).get("4066648")?.reb,
    ).toBe(6.2);
    expect(
      boxScoreMetricValue(
        { pts: "8", reb: "1", ast: "2", three: "5-9", min: "28" },
        "threes",
      ),
    ).toBe(5);
  });

  it("auto-sorts 2026-27 leaders by FG% and minutes using last season extras", () => {
    const order = createDefaultRankedOrder();
    const sortFilled = (metric: "fgPct" | "minutes" | "games") => {
      const slots = autoFillEveryTeamSlots("2026-27", {}, metric);
      return autoSortRankedOrder(
        order,
        rankedMetricValues(order, slots, "2026-27", {}, metric),
      );
    };
    const fg = sortFilled("fgPct");
    const minutes = sortFilled("minutes");
    const games = sortFilled("games");
    expect(fg.ranked).toBeGreaterThan(20);
    expect(minutes.ranked).toBeGreaterThan(20);
    expect(games.ranked).toBeGreaterThan(20);
    expect(fg.order).not.toEqual(minutes.order);
  });

  it("averages team stats and filters East / Atlantic for populate", () => {
    expect(matchingTeamIds({ conference: "East" })).toHaveLength(15);
    expect(matchingTeamIds({ division: "Atlantic" })).toEqual([
      "BOS",
      "BKN",
      "NYK",
      "PHI",
      "TOR",
    ]);
    const okc = teamStatValue("OKC", "2026-27", "points");
    const cha = teamStatValue("CHA", "2026-27", "points");
    expect(okc).not.toBeNull();
    expect(cha).not.toBeNull();
    expect(okc!).toBeGreaterThan(cha!);
  });

  it("lifts the Jazz cell logo without changing the other 29", () => {
    expect(everyTeamLogoBackdrop("OKC")).toEqual({
      alpha: ET_LOGO_ALPHA,
      brightness: 1,
    });
    expect(everyTeamLogoBackdrop("UTA").alpha).toBe(ET_JAZZ_LOGO_ALPHA);
    expect(everyTeamLogoBackdrop("UTA").brightness).toBe(ET_JAZZ_LOGO_BRIGHTNESS);
    expect(ET_JAZZ_LOGO_ALPHA).toBeGreaterThan(ET_LOGO_ALPHA);
    expect(ET_JAZZ_LOGO_BRIGHTNESS).toBeGreaterThan(1);
  });

  it("fills the second face from a date range and honors same position", () => {
    const season = everyTeamCurrentSeason();
    const roster = listRosterPlayers("OKC", season);
    const guard = roster.find((player) => player.position === "PG")!;
    const center = roster.find((player) => player.position === "C")!;
    const index = slotIndexForTeam("OKC");
    const line = (id: string, pts: string) => ({
      athleteId: id,
      teamId: "OKC",
      games: 3,
      game: { stats: { pts, reb: "0", ast: "0" } },
    });
    const rows = [line(center.id, "40"), line(guard.id, "10")];
    const occupied = createEmptyEveryTeamSlots();
    occupied[index] = "leader";
    const blank = createEmptyEveryTeamSlots();
    expect(
      fillEveryTeamPartnersFromRange(blank, occupied, rows, "points").slots[index],
    ).toBe(center.id);
    expect(
      fillEveryTeamPartnersFromNight(blank, occupied, rows, "pts", "PG", season)
        .partners[index],
    ).toBe(guard.id);
  });
});
