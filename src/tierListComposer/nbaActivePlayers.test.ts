import { describe, expect, it } from "vitest";
import catalog from "../../data/every-team-historical-rosters.json";
import {
  hydrateEveryTeamRosters,
  rosterAsTierPlayers,
  assignStarterSlots,
  withRosterDepth,
} from "../everyTeamComposer/historicalRosters";
import { DIVISIONS } from "../lib/divisions";
import { NBA_TEAMS } from "../standingsComposer/teams";
import {
  AGE_SPAN,
  ALL_STAR_FILTER,
  EXAMPLE_PLAYER_IDS,
  EMPTY_PLAYER_FILTERS,
  ROLE_BENCH_FILTER,
  ROLE_STARTER_FILTER,
  EXPERIENCE_SPAN,
  HEIGHT_SPAN,
  INTERNATIONAL_FILTER,
  LOTTERY_FILTER,
  NBA_ACTIVE_PLAYER_COUNT,
  NBA_ACTIVE_PLAYERS,
  NBA_HEADSHOT_CDN,
  NBA_HEADSHOT_FALLBACKS,
  NBA_ROSTER_SOURCE,
  NEVER_ALL_STAR_FILTER,
  NON_LOTTERY_FILTER,
  PLAYER_SCORING_SEASON,
  PLAYER_SCORING_SOURCE,
  UNDRAFTED_FILTER,
  getPlayer,
  isComposerHeadshotUrl,
  isEmptyPlayerFilters,
  parsePlayerPickerSort,
  parsePlayerSearchFilters,
  onePlayerPerTeam,
  searchPlayers,
  sortPlayers,
  TEAM_FILTERS,
} from "./nbaActivePlayers";

const POSITIONS = new Set(["PG", "SG", "SF", "PF", "C", "G", "F"]);

describe("active NBA player catalog", () => {
  it("covers every current ESPN roster with CDN headshots and filter fields", () => {
    expect(NBA_ACTIVE_PLAYER_COUNT).toBeGreaterThanOrEqual(450);
    expect(NBA_ACTIVE_PLAYERS).toHaveLength(NBA_ACTIVE_PLAYER_COUNT);
    const teams = new Set(NBA_ACTIVE_PLAYERS.map((player) => player.team));
    expect(
      [...teams].filter((team) => team !== "FA").sort(),
    ).toEqual([...NBA_TEAMS.map((team) => team.id)].sort());
    const freeAgents = NBA_ACTIVE_PLAYERS.filter((player) => player.team === "FA");
    expect(freeAgents.length).toBeGreaterThanOrEqual(20);
    expect(freeAgents.length).toBeLessThanOrEqual(36);
    const camThomas = NBA_ACTIVE_PLAYERS.find(
      (player) => player.name === "Cam Thomas",
    );
    expect(camThomas?.team).toBe("UTA");
    expect(camThomas?.id).toBe("4432174");
    expect(TEAM_FILTERS.some((team) => team.id === "FA")).toBe(true);
    expect(
      searchPlayers("", { team: "FA" }).every((player) => player.team === "FA"),
    ).toBe(true);
    expect(searchPlayers("", { team: "FA" }).length).toBe(freeAgents.length);
    expect(
      NBA_ACTIVE_PLAYERS.every(
        (player) =>
          isComposerHeadshotUrl(player.headshotUrl) &&
          Number.isFinite(player.age) &&
          Number.isFinite(player.heightInches) &&
          POSITIONS.has(player.position) &&
          DIVISIONS.includes(player.division),
      ),
    ).toBe(true);
    expect(NBA_HEADSHOT_CDN).toContain("a.espncdn.com");
    expect(NBA_ROSTER_SOURCE).toContain("site.api.espn.com");
    expect(
      NBA_ACTIVE_PLAYERS.every(
        (player) =>
          (player.draftYear == null || Number.isFinite(player.draftYear)) &&
          (player.country == null || player.country.length > 1) &&
          Number.isFinite(player.experienceYears) &&
          typeof player.allStar === "boolean" &&
          Number.isFinite(player.ppg) &&
          (player.conference === "East" || player.conference === "West"),
      ),
    ).toBe(true);
  });

  it("puts Aaron Gordon on the Clippers and Rui Hachimura on the Nuggets", () => {
    const gordon = getPlayer("3064290");
    expect(gordon?.name).toBe("Aaron Gordon");
    expect(gordon?.team).toBe("LAC");
    const rui = getPlayer("4066648");
    expect(rui?.name).toBe("Rui Hachimura");
    expect(rui?.team).toBe("DEN");
  });

  it("puts Kingston Flemings on the Hawks with a live ESPN players/full mug", () => {
    const flemings = getPlayer("5149077");
    expect(flemings?.name).toBe("Kingston Flemings");
    expect(flemings?.team).toBe("ATL");
    expect(flemings?.headshotUrl).toBe(
      "https://a.espncdn.com/i/headshots/nba/players/full/5149077.png",
    );
    expect(searchPlayers("flemings").some((player) => player.id === "5149077")).toBe(
      true,
    );
  });

  it("puts Gary Trent Jr. on the Blazers", () => {
    const trent = getPlayer("4277843");
    expect(trent?.name).toBe("Gary Trent Jr.");
    expect(trent?.team).toBe("POR");
  });

  it("uses a previous-team or college shot when the NBA ESPN PNG 404s", () => {
    const payton = getPlayer("4066354");
    expect(payton?.name).toBe("Payton Pritchard");
    expect(payton?.headshotUrl).toBe(
      "https://a.espncdn.com/i/headshots/nba/players/full/4066354.png",
    );

    const rafael = getPlayer("4684443");
    expect(rafael?.name).toBe("Rafael Castro");
    expect(rafael?.headshotUrl).toContain("mens-college-basketball");
    expect(rafael?.team).toBe("ATL");

    expect(getPlayer("4997530")?.headshotUrl).toBe("/composer-headshots/4997530.png");
    expect(getPlayer("5106708")?.headshotUrl).toContain("mens-college-basketball");

    const solved = NBA_HEADSHOT_FALLBACKS.filter(
      (row) => row.source !== "nba-espn-missing",
    );
    expect(solved.map((row) => row.name).sort()).toEqual([
      "John Ukomadu",
      "Khalifa Diop",
      "Rafael Castro",
    ]);
    expect(
      NBA_HEADSHOT_FALLBACKS.every((row) => row.source !== "nba-espn-missing"),
    ).toBe(true);
  });

  it("looks up and searches by name or team", () => {
    const lebron = getPlayer("1966");
    expect(lebron?.name).toMatch(/LeBron/i);
    const curry = searchPlayers("curry");
    expect(curry.some((player) => player.name.includes("Curry"))).toBe(true);
    expect(
      searchPlayers("wemby").some((player) => player.id === EXAMPLE_PLAYER_IDS.wemby),
    ).toBe(true);
    const lakers = searchPlayers("LAL");
    expect(lakers.length).toBeGreaterThan(5);
    expect(lakers.every((player) => player.team === "LAL")).toBe(true);
  });

  it("treats G and F as the whole group and keeps free agents out of divisions", () => {
    const guards = searchPlayers("", { position: "G" });
    expect(guards.some((player) => player.position === "PG")).toBe(true);
    expect(guards.some((player) => player.position === "SG")).toBe(true);
    expect(guards.every((player) => ["PG", "SG", "G"].includes(player.position))).toBe(true);
    const forwards = searchPlayers("", { position: "F" });
    expect(forwards.every((player) => ["SF", "PF", "F"].includes(player.position))).toBe(true);
    expect(searchPlayers("", { conference: "East" }).some((player) => player.team === "FA")).toBe(false);
  });

  it("AND-combines team, age, height, division, and position filters", () => {
    const lakers = searchPlayers("", { team: "LAL" });
    expect(lakers.length).toBeGreaterThan(5);
    expect(lakers.every((player) => player.team === "LAL")).toBe(true);

    const veterans = searchPlayers("", { ageRange: { min: 35, max: AGE_SPAN.max } });
    expect(veterans.every((player) => player.age >= 35)).toBe(true);
    expect(veterans.some((player) => player.id === "1966")).toBe(true);

    const ages2123 = searchPlayers("", { ageRange: { min: 21, max: 23 } });
    expect(ages2123.every((player) => player.age >= 21 && player.age <= 23)).toBe(
      true,
    );
    expect(ages2123.length).toBeGreaterThan(0);
    expect(ages2123.length).toBeLessThan(NBA_ACTIVE_PLAYER_COUNT);

    const sevenFooters = searchPlayers("", {
      heightRange: { min: 84, max: HEIGHT_SPAN.max },
    });
    expect(sevenFooters.every((player) => player.heightInches >= 84)).toBe(true);
    expect(sevenFooters.some((player) => player.id === "5104157")).toBe(true);

    const pacific = searchPlayers("", { division: "Pacific" });
    expect(pacific.every((player) => player.division === "Pacific")).toBe(true);

    const pointGuards = searchPlayers("", { position: "PG" });
    expect(pointGuards.every((player) => player.position === "PG")).toBe(true);
    expect(pointGuards.some((player) => player.id === "3975")).toBe(true);

    const pacificGuards = searchPlayers("", {
      division: "Pacific",
      position: "PG",
    });
    expect(pacificGuards.length).toBeGreaterThan(0);
    expect(
      pacificGuards.every(
        (player) => player.division === "Pacific" && player.position === "PG",
      ),
    ).toBe(true);
    expect(pacificGuards.length).toBeLessThan(pointGuards.length);

    const named = searchPlayers("curry", { team: "GSW", position: "PG" });
    expect(named.some((player) => player.id === "3975")).toBe(true);
    expect(searchPlayers("curry", { team: "BOS" })).toHaveLength(0);

    const knicks = searchPlayers("", { team: "NYK" });
    expect(knicks.length).toBeGreaterThan(5);
    expect(knicks.every((player) => player.team === "NYK")).toBe(true);
    expect(knicks.some((player) => player.team === "BKN")).toBe(false);
  });

  it("filters All-Star, conference, country, experience, draft class, and lottery", () => {
    const allStars = searchPlayers("", { allStar: ALL_STAR_FILTER });
    expect(allStars.length).toBeGreaterThan(20);
    expect(allStars.every((player) => player.allStar)).toBe(true);
    expect(allStars.some((player) => player.id === "1966")).toBe(true);
    expect(allStars.some((player) => player.id === "3112335")).toBe(true);

    const never = searchPlayers("", { allStar: NEVER_ALL_STAR_FILTER });
    expect(never.every((player) => !player.allStar)).toBe(true);
    expect(never.length + allStars.length).toBe(NBA_ACTIVE_PLAYER_COUNT);

    const west = searchPlayers("", { conference: "West" });
    expect(west.length).toBeGreaterThan(100);
    expect(west.every((player) => player.conference === "West")).toBe(true);

    const serbia = searchPlayers("", { country: "Serbia" });
    expect(serbia.some((player) => player.id === "3112335")).toBe(true);
    expect(serbia.every((player) => player.country === "Serbia")).toBe(true);

    const international = searchPlayers("", { country: INTERNATIONAL_FILTER });
    expect(international.every((player) => player.country !== "United States")).toBe(
      true,
    );
    expect(international.length).toBeGreaterThan(20);

    const vets = searchPlayers("", {
      experienceRange: { min: 11, max: EXPERIENCE_SPAN.max },
    });
    expect(vets.every((player) => player.experienceYears >= 11)).toBe(true);
    expect(vets.some((player) => player.id === "1966")).toBe(true);

    const young = searchPlayers("", { experienceRange: { min: 0, max: 2 } });
    expect(young.every((player) => player.experienceYears <= 2)).toBe(true);
    expect(young.length).toBeGreaterThan(0);

    const class2014 = searchPlayers("", { draftClass: "2014" });
    expect(class2014.every((player) => player.draftYear === 2014)).toBe(true);
    expect(class2014.some((player) => player.id === "3112335")).toBe(true);

    const lottery = searchPlayers("", { draftStatus: LOTTERY_FILTER });
    expect(
      lottery.every(
        (player) => player.draftRound === 1 && (player.draftPick ?? 99) <= 14,
      ),
    ).toBe(true);
    expect(lottery.some((player) => player.id === "1966")).toBe(true);

    const undrafted = searchPlayers("", { draftStatus: UNDRAFTED_FILTER });
    expect(undrafted.every((player) => player.draftYear == null)).toBe(true);
    expect(undrafted.length).toBeGreaterThan(10);

    const nonLottery = searchPlayers("", { draftStatus: NON_LOTTERY_FILTER });
    expect(
      nonLottery.every(
        (player) =>
          player.draftYear != null &&
          !(player.draftRound === 1 && (player.draftPick ?? 99) <= 14),
      ),
    ).toBe(true);

    const westAllStars = searchPlayers("", {
      conference: "West",
      allStar: ALL_STAR_FILTER,
    });
    expect(westAllStars.length).toBeGreaterThan(0);
    expect(
      westAllStars.every(
        (player) => player.conference === "West" && player.allStar,
      ),
    ).toBe(true);
    expect(westAllStars.length).toBeLessThan(allStars.length);
  });

  it("sorts the picker by 2026-27 ESPN Regular PPG, then by name", () => {
    expect(PLAYER_SCORING_SEASON).toBe("2026-27");
    expect(PLAYER_SCORING_SOURCE).toContain("site.web.api.espn.com");
    expect(PLAYER_SCORING_SOURCE).toContain("isqualified=false");

    const luka = getPlayer("3945274");
    const shai = getPlayer("4278073");
    const mikel = getPlayer("5101761");
    expect(luka?.ppg).toBe(36);
    expect(shai?.ppg).toBe(30.7);
    expect(mikel?.name).toBe("Mikel Brown Jr.");
    expect(mikel?.ppg).toBe(15);
    expect(NBA_ACTIVE_PLAYERS.filter((player) => player.ppg > 0).length).toBeGreaterThan(
      450,
    );

    const byPoints = sortPlayers(NBA_ACTIVE_PLAYERS, "points");
    expect(byPoints[0]?.id).toBe("3945274");
    expect(byPoints[1]?.id).toBe("4594268");
    for (let index = 1; index < byPoints.length; index += 1) {
      expect(byPoints[index - 1].ppg).toBeGreaterThanOrEqual(byPoints[index].ppg);
    }

    const byName = sortPlayers(NBA_ACTIVE_PLAYERS, "name");
    expect(byName[0]?.name.localeCompare(byName[1]?.name ?? "")).toBeLessThanOrEqual(0);
    expect(parsePlayerPickerSort("points")).toBe("points");
    expect(parsePlayerPickerSort("name")).toBe("name");
    expect(parsePlayerPickerSort("depth")).toBe("depth");
    expect(parsePlayerPickerSort("nope")).toBe("name");
  });

  it("round-trips range filters and treats full spans as cleared", () => {
    expect(isEmptyPlayerFilters(EMPTY_PLAYER_FILTERS)).toBe(true);
    const stored = parsePlayerSearchFilters({
      team: "BOS",
      ageRange: { min: 21, max: 25 },
      heightRange: { min: 78, max: 81 },
      experienceRange: { min: 1, max: 4 },
    });
    expect(stored.team).toBe("BOS");
    expect(stored.ageRange).toEqual({ min: 21, max: 25 });
    expect(stored.heightRange).toEqual({ min: 78, max: 81 });
    expect(stored.experienceRange).toEqual({ min: 1, max: 4 });
    expect(isEmptyPlayerFilters(stored)).toBe(false);
    expect(isEmptyPlayerFilters(parsePlayerSearchFilters({}))).toBe(true);
    const scoring = parsePlayerSearchFilters({
      pointsRange: { min: 10, max: 28 },
      minutesRange: { min: 12, max: 36 },
      statsWindow: "2025-26",
    });
    expect(scoring.pointsRange).toEqual({ min: 10, max: 28 });
    expect(scoring.minutesRange).toEqual({ min: 12, max: 36 });
    expect(scoring.statsWindow).toBe("2025-26");
    const catalogHot = searchPlayers("", {
      pointsRange: { min: 30, max: 50 },
    });
    expect(catalogHot.every((player) => player.ppg >= 30)).toBe(true);
    expect(catalogHot.some((player) => player.id === "3945274")).toBe(true);
  });

  it("filters starters vs bench from the Every Team depth chart", () => {
    hydrateEveryTeamRosters(
      catalog as unknown as Parameters<typeof hydrateEveryTeamRosters>[0],
    );
    const okc = rosterAsTierPlayers("OKC", "2012-13");
    const starters = searchPlayers("", { role: ROLE_STARTER_FILTER }, okc);
    expect(starters).toHaveLength(5);
    expect(starters.every((player) => player.depth === 1)).toBe(true);
    expect(starters.map((player) => player.position)).toEqual([
      "PG",
      "SG",
      "SF",
      "PF",
      "C",
    ]);
    const bench = searchPlayers("", { role: ROLE_BENCH_FILTER }, okc);
    expect(bench.every((player) => player.depth !== 1)).toBe(true);
    expect(bench.length).toBe(okc.length - 5);
    const startingC = searchPlayers(
      "",
      { role: ROLE_STARTER_FILTER, position: "C" },
      okc,
    );
    expect(startingC.map((player) => player.name)).toEqual(["Kendrick Perkins"]);

    const current = withRosterDepth(NBA_ACTIVE_PLAYERS);
    const nowStarters = searchPlayers("", { role: ROLE_STARTER_FILTER }, current);
    expect(nowStarters.length).toBeGreaterThan(100);
    expect(nowStarters.every((player) => player.depth === 1)).toBe(true);
    const nowCenters = searchPlayers(
      "",
      { role: ROLE_STARTER_FILTER, position: "C" },
      current,
    );
    expect(nowCenters.length).toBeGreaterThan(20);
    expect(nowCenters.length).toBeLessThanOrEqual(30);
    expect(
      nowCenters.every(
        (player) => player.starterSlot === "C" && player.depth === 1,
      ),
    ).toBe(true);
    expect(
      parsePlayerSearchFilters({ role: ROLE_STARTER_FILTER }).role,
    ).toBe(ROLE_STARTER_FILTER);
    expect(isEmptyPlayerFilters({ ...EMPTY_PLAYER_FILTERS, role: ROLE_STARTER_FILTER })).toBe(
      false,
    );
  });

  it("fills one starter per team at every position", () => {
    hydrateEveryTeamRosters(
      catalog as unknown as Parameters<typeof hydrateEveryTeamRosters>[0],
    );
    const current = withRosterDepth(NBA_ACTIVE_PLAYERS);
    for (const position of ["PG", "SG", "SF", "PF", "C"]) {
      const starters = searchPlayers(
        "",
        { role: ROLE_STARTER_FILTER, position },
        current,
      );
      expect(starters).toHaveLength(30);
      expect(new Set(starters.map((player) => player.team)).size).toBe(30);
    }
    const all = searchPlayers("", { role: ROLE_STARTER_FILTER }, current);
    const single = onePlayerPerTeam(all, (player) => player.ppg);
    expect(single).toHaveLength(30);
    expect(new Set(single.map((player) => player.team)).size).toBe(30);
    expect(onePlayerPerTeam(all, () => null)).toHaveLength(30);
  });

  it("moves a doubled-up starter to the open spot", () => {
    const slots = assignStarterSlots([
      { id: "pg", position: "PG", height: 74 },
      { id: "short", position: "SG", height: 76 },
      { id: "tall", position: "SG", height: 80 },
      { id: "pf", position: "PF", height: 81 },
      { id: "c", position: "C", height: 84 },
    ]);
    expect(slots.get("short")).toBe("SG");
    expect(slots.get("tall")).toBe("SF");
  });
});
