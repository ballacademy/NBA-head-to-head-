import espnRegularFile from "../../data/nba-espn-regular-season-averages.json";
import playerAveragesFile from "../../data/nba-player-stat-averages.json";
import type { ComposerStatsSample } from "../instagramComposer/composerStatsSample";
import {
  getConferenceForTeam,
  getDivisionForTeam,
} from "../lib/divisions";
import { getBlankPerson, isBlankPersonId } from "../instagramComposer/blankPerson";
import { coachMatchesTeam, getCoach, isCoachId } from "../instagramComposer/nbaCoaches";
import { NBA_TEAMS, NBA_TEAMS_BY_ID } from "../standingsComposer/teams";
import {
  NBA_ACTIVE_PLAYERS_BY_ID,
  type TierPlayer,
} from "../tierListComposer/nbaActivePlayers";

export interface EveryTeamRosterPlayer {
  id: string;
  name: string;
  position: string;
  depth: number;
  headshotUrl: string;
  pts: number | null;
  reb: number | null;
  ast: number | null;
  stl: number | null;
  blk: number | null;
  gp?: number | null;
  min?: number | null;
  tov?: number | null;
  fg3m?: number | null;
  fgPct?: number | null;
  fg3Pct?: number | null;
  ftPct?: number | null;
  efgPct?: number | null;
  tsPct?: number | null;
  per?: number | null;
  usgPct?: number | null;
  bpm?: number | null;
  vorp?: number | null;
  ws?: number | null;
  ows?: number | null;
  dws?: number | null;
  wsPer48?: number | null;
  obpm?: number | null;
  dbpm?: number | null;
  pace?: number | null;
  offRtg?: number | null;
  defRtg?: number | null;
  netRtg?: number | null;
  tovPct?: number | null;
  orbPct?: number | null;
  chargesDrawn?: number | null;
  deflections?: number | null;
  looseBallsRecovered?: number | null;
  screenAssists?: number | null;
  contestedShots?: number | null;
  contestedShots2pt?: number | null;
  contestedShots3pt?: number | null;
  boxOuts?: number | null;
  offBoxOuts?: number | null;
  defBoxOuts?: number | null;
  screenAstPts?: number | null;
}

/** This-season ESPN counting line. Overlay replaces last-year / preseason scraps. */
export interface LiveCountingStats {
  gp: number;
  min?: number | null;
  pts?: number | null;
  reb?: number | null;
  ast?: number | null;
  stl?: number | null;
  blk?: number | null;
  tov?: number | null;
  fg3m?: number | null;
  fgPct?: number | null;
  fg3Pct?: number | null;
  ftPct?: number | null;
}

const espnRegularAverages = espnRegularFile as {
  season: string;
  byEspnId: Record<string, LiveCountingStats>;
};

export const ESPN_REGULAR_AVERAGES_SEASON = espnRegularAverages.season;
const espnRegularById = new Map(
  Object.entries(espnRegularAverages.byEspnId),
);

type SeasonAverageExtras = Omit<
  EveryTeamRosterPlayer,
  "id" | "name" | "position" | "depth" | "headshotUrl" | "pts" | "reb" | "ast" | "stl" | "blk"
>;

const seasonAverages = playerAveragesFile as {
  season: string;
  byEspnId: Record<string, SeasonAverageExtras>;
};

const EXTRA_KEYS: Array<keyof SeasonAverageExtras> = [
  "gp",
  "min",
  "tov",
  "fg3m",
  "fgPct",
  "fg3Pct",
  "ftPct",
  "efgPct",
  "tsPct",
  "per",
  "usgPct",
  "bpm",
  "vorp",
  "ws",
  "ows",
  "dws",
  "wsPer48",
  "obpm",
  "dbpm",
  "pace",
  "offRtg",
  "defRtg",
  "netRtg",
  "tovPct",
  "orbPct",
  "chargesDrawn",
  "deflections",
  "looseBallsRecovered",
  "screenAssists",
  "contestedShots",
  "contestedShots2pt",
  "contestedShots3pt",
  "boxOuts",
  "offBoxOuts",
  "defBoxOuts",
  "screenAstPts",
];

export interface EveryTeamSeasonCell {
  missing?: boolean;
  reason?: string;
  historyId?: string;
  historyName?: string;
  source?: string;
  players?: EveryTeamRosterPlayer[];
}

interface HistoricalCatalog {
  currentSeason: string;
  seasons: string[];
  rosters: Record<string, Record<string, EveryTeamSeasonCell>>;
}

let currentSeason = "2026-27";
let seasons: string[] = [];
let rosters: Record<string, Record<string, EveryTeamSeasonCell>> = {};
let loaded = false;
let loading: Promise<void> | null = null;
let priorStatsCache: {
  season: string;
  byId: Map<string, EveryTeamRosterPlayer>;
} | null = null;
let depthIndexCache: {
  season: string;
  byId: Map<string, Array<{ teamId: string; depth: number }>>;
} | null = null;
let starterSlotCache: {
  season: string;
  byKey: Map<string, StarterSlot>;
} | null = null;
let liveSeasonAverages: Map<string, LiveCountingStats> | null = null;
let liveWindowAverages: Map<string, LiveCountingStats> | null = null;
let liveEpoch = 0;

export const EVERY_TEAM_SORT_KEY = "ddgm:every-team-player-sort";

export const isEveryTeamRostersReady = () => loaded;

export const everyTeamSeasons = () => seasons;

export const everyTeamCurrentSeason = () => currentSeason;

const toLiveMap = (
  value:
    | Map<string, LiveCountingStats>
    | Record<string, LiveCountingStats>
    | null,
) => {
  if (!value) {
    return null;
  }
  return value instanceof Map ? value : new Map(Object.entries(value));
};

/** ESPN regular-season averages for the live board year. */
export const hydrateLiveSeasonAverages = (
  value:
    | Map<string, LiveCountingStats>
    | Record<string, LiveCountingStats>
    | null,
) => {
  liveSeasonAverages = toLiveMap(value);
  liveEpoch += 1;
};

export const liveCountingEpoch = () => liveEpoch;

/** Box-score window (last week / last 5) — wins over season averages while set. */
export const hydrateLiveWindowAverages = (
  value:
    | Map<string, LiveCountingStats>
    | Record<string, LiveCountingStats>
    | null,
) => {
  liveWindowAverages = toLiveMap(value);
};

export const hasLiveSeasonAverages = () =>
  Boolean(liveSeasonAverages && liveSeasonAverages.size > 0);

const hasLiveCountingOverlay = () =>
  Boolean(liveSeasonAverages || liveWindowAverages);

export const clearLiveCountingStats = () => {
  liveSeasonAverages = null;
  liveWindowAverages = null;
};

export const hydrateEveryTeamRosters = (payload: HistoricalCatalog) => {
  currentSeason = payload.currentSeason;
  seasons = payload.seasons.slice();
  rosters = payload.rosters;
  loaded = true;
  priorStatsCache = null;
  depthIndexCache = null;
  starterSlotCache = null;
  liveSeasonAverages = null;
  liveWindowAverages = null;
};

export const loadEveryTeamRosters = async () => {
  if (loaded) {
    return;
  }
  if (!loading) {
    loading = fetch("/every-team-historical-rosters.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Rosters ${response.status}`);
        }
        return response.json() as Promise<HistoricalCatalog>;
      })
      .then(hydrateEveryTeamRosters)
      .finally(() => {
        loading = null;
      });
  }
  await loading;
};

export const parseEveryTeamSeason = (value: unknown): string =>
  typeof value === "string" && seasons.includes(value) ? value : currentSeason;

export const parseCellSeasons = (value: unknown): Record<string, string> => {
  if (!value || typeof value !== "object") {
    return {};
  }
  const raw = value as Record<string, unknown>;
  const next: Record<string, string> = {};
  Object.keys(raw).forEach((teamId) => {
    if (!NBA_TEAMS_BY_ID[teamId]) {
      return;
    }
    const season = raw[teamId];
    if (typeof season === "string" && seasons.includes(season)) {
      next[teamId] = season;
    }
  });
  return next;
};

export const seasonForTeam = (
  teamId: string,
  boardSeason: string,
  cellSeasons: Record<string, string> = {},
) => cellSeasons[teamId] ?? boardSeason;

export const setCellSeason = (
  cellSeasons: Record<string, string>,
  teamId: string,
  season: string,
  boardSeason: string,
): Record<string, string> => {
  const next = { ...cellSeasons };
  if (!season || season === boardSeason) {
    delete next[teamId];
  } else {
    next[teamId] = season;
  }
  return next;
};

export const getSeasonCell = (
  teamId: string,
  season: string,
): EveryTeamSeasonCell | null => rosters[teamId]?.[season] ?? null;

export const isMissingSeason = (teamId: string, season: string) =>
  getSeasonCell(teamId, season)?.missing === true;

export const missingSeasonReason = (teamId: string, season: string) =>
  getSeasonCell(teamId, season)?.reason ?? `No ${season} roster for ${teamId}.`;

const rawRosterPlayers = (
  teamId: string,
  season: string,
): EveryTeamRosterPlayer[] => {
  const cell = getSeasonCell(teamId, season);
  if (!cell || cell.missing) {
    return [];
  }
  return (cell.players ?? []).map((player) => {
    const catalogMug = NBA_ACTIVE_PLAYERS_BY_ID[player.id]?.headshotUrl;
    return catalogMug && catalogMug !== player.headshotUrl
      ? { ...player, headshotUrl: catalogMug }
      : player;
  });
};

export const previousSeason = (season: string) => {
  const [start] = season.split("-");
  const startYear = Number(start);
  if (!startYear) {
    return season;
  }
  const end = String(startYear).slice(-2).padStart(2, "0");
  return `${startYear - 1}-${end}`;
};

const highScorerCount = (season: string) => {
  let count = 0;
  Object.keys(rosters).forEach((teamId) => {
    rawRosterPlayers(teamId, season).forEach((player) => {
      if (player.pts != null && player.pts >= 27) {
        count += 1;
      }
    });
  });
  return count;
};

/**
 * Upcoming/current year often has ESPN preseason scraps, not a BBR table.
 * Regular sample uses this season once the ESPN by-athlete table exists;
 * otherwise it borrows last year. Preseason keeps the current year scraps.
 */
export const statsSeasonFor = (
  season: string,
  sample: ComposerStatsSample = "regular",
) => {
  if (sample === "preseason" || season !== currentSeason) {
    return season;
  }
  if (
    ESPN_REGULAR_AVERAGES_SEASON === currentSeason &&
    espnRegularById.size > 0
  ) {
    return season;
  }
  const prev = previousSeason(season);
  if (!seasons.includes(prev)) {
    return season;
  }
  if (highScorerCount(season) < 3 && highScorerCount(prev) >= 3) {
    return prev;
  }
  return season;
};

const priorStatsById = (statsSeason: string) => {
  if (priorStatsCache?.season === statsSeason) {
    return priorStatsCache.byId;
  }
  const byId = new Map<string, EveryTeamRosterPlayer>();
  Object.keys(rosters).forEach((teamId) => {
    rawRosterPlayers(teamId, statsSeason).forEach((player) => {
      if (!byId.has(player.id)) {
        byId.set(player.id, player);
      }
    });
  });
  priorStatsCache = { season: statsSeason, byId };
  return byId;
};

/** Last season’s row for this player, even if they switched teams. */
const priorPlayerStats = (
  playerId: string,
  teamId: string,
  statsSeason: string,
): EveryTeamRosterPlayer | null =>
  rawRosterPlayers(teamId, statsSeason).find(
    (candidate) => candidate.id === playerId,
  ) ??
  priorStatsById(statsSeason).get(playerId) ??
  null;

const extrasForSeason = (
  playerId: string,
  statsSeason: string,
): SeasonAverageExtras | null => {
  if (statsSeason !== seasonAverages.season) {
    return null;
  }
  return seasonAverages.byEspnId[playerId] ?? null;
};

const mergeSeasonAverages = (
  player: EveryTeamRosterPlayer,
  statsSeason: string,
): EveryTeamRosterPlayer => {
  const extras = extrasForSeason(player.id, statsSeason);
  if (!extras) {
    return player;
  }
  const next: EveryTeamRosterPlayer = { ...player };
  EXTRA_KEYS.forEach((key) => {
    const value = extras[key];
    if (typeof value === "number") {
      next[key] = value;
    }
  });
  return next;
};

const blankCountingStats = (
  player: EveryTeamRosterPlayer,
): EveryTeamRosterPlayer => ({
  ...player,
  pts: null,
  reb: null,
  ast: null,
  stl: null,
  blk: null,
  gp: 0,
  min: null,
  tov: null,
  fg3m: null,
  fgPct: null,
  fg3Pct: null,
  ftPct: null,
});

const applyLiveCountingStats = (
  player: EveryTeamRosterPlayer,
  live: LiveCountingStats,
): EveryTeamRosterPlayer => ({
  ...player,
  gp: live.gp,
  min: live.min ?? null,
  pts: live.pts ?? null,
  reb: live.reb ?? null,
  ast: live.ast ?? null,
  stl: live.stl ?? null,
  blk: live.blk ?? null,
  tov: live.tov ?? null,
  fg3m: live.fg3m ?? null,
  fgPct: live.fgPct ?? null,
  fg3Pct: live.fg3Pct ?? null,
  ftPct: live.ftPct ?? null,
});

/**
 * Window box scores beat ESPN season averages. Missing from a live map is
 * "did not play" — not last year's TOR/LAL line on a new club.
 */
const resolveLiveCounting = (
  playerId: string,
  season: string,
  sample: ComposerStatsSample,
): LiveCountingStats | null | undefined => {
  if (liveWindowAverages) {
    return liveWindowAverages.get(playerId) ?? null;
  }
  if (
    liveSeasonAverages &&
    season === currentSeason &&
    sample === "regular"
  ) {
    return liveSeasonAverages.get(playerId) ?? null;
  }
  return undefined;
};

/** Live overlay, then the baked ESPN Regular table for this board year. */
const resolveCountingOverlay = (
  playerId: string,
  season: string,
  sample: ComposerStatsSample,
): LiveCountingStats | null | undefined => {
  const live = resolveLiveCounting(playerId, season, sample);
  if (live !== undefined) {
    return live;
  }
  if (sample === "regular" && season === ESPN_REGULAR_AVERAGES_SEASON) {
    return espnRegularById.get(playerId) ?? null;
  }
  return undefined;
};

export const regularCountingForPlayer = (
  playerId: string,
  season: string,
  sample: ComposerStatsSample = "regular",
): LiveCountingStats | null => {
  const overlay = resolveCountingOverlay(playerId, season, sample);
  return overlay ?? null;
};

const applyLiveLayer = (
  player: EveryTeamRosterPlayer,
  season: string,
  sample: ComposerStatsSample,
): EveryTeamRosterPlayer => {
  const live = resolveCountingOverlay(player.id, season, sample);
  if (live === undefined) {
    return player;
  }
  if (!live || live.gp <= 0) {
    return blankCountingStats(player);
  }
  return applyLiveCountingStats(player, live);
};

/** Season averages for a player, using last year’s table when this year is empty. */
export const playerRowForSeason = (
  playerId: string,
  season: string,
  teamId?: string | null,
  sample: ComposerStatsSample = "regular",
): EveryTeamRosterPlayer | null => {
  if (!playerId) {
    return null;
  }
  const statsSeason = statsSeasonFor(season, sample);
  const row = teamId
    ? priorPlayerStats(playerId, teamId, statsSeason)
    : (priorStatsById(statsSeason).get(playerId) ?? null);
  const found = row ?? priorStatsById(statsSeason).get(playerId) ?? null;
  if (!found) {
    return null;
  }
  return applyLiveLayer(
    mergeSeasonAverages(found, statsSeason),
    season,
    sample,
  );
};

const overlayLastSeasonStats = (
  player: EveryTeamRosterPlayer,
  teamId: string,
  season: string,
  sample: ComposerStatsSample = "regular",
): EveryTeamRosterPlayer => {
  if (resolveCountingOverlay(player.id, season, sample) !== undefined) {
    return applyLiveLayer(player, season, sample);
  }
  const statsSeason = statsSeasonFor(season, sample);
  if (statsSeason === season) {
    return mergeSeasonAverages(player, statsSeason);
  }
  const prior = priorPlayerStats(player.id, teamId, statsSeason);
  if (!prior) {
    return mergeSeasonAverages(
      {
        ...player,
        pts: null,
        reb: null,
        ast: null,
        stl: null,
        blk: null,
      },
      statsSeason,
    );
  }
  const overlay: EveryTeamRosterPlayer = {
    ...player,
    pts: prior.pts,
    reb: prior.reb,
    ast: prior.ast,
    stl: prior.stl,
    blk: prior.blk,
  };
  EXTRA_KEYS.forEach((key) => {
    const value = prior[key];
    if (typeof value === "number") {
      overlay[key] = value;
    }
  });
  return mergeSeasonAverages(overlay, statsSeason);
};

export const listRosterPlayers = (
  teamId: string,
  season: string,
  sample: ComposerStatsSample = "regular",
): EveryTeamRosterPlayer[] =>
  rawRosterPlayers(teamId, season).map((player) =>
    overlayLastSeasonStats(player, teamId, season, sample),
  );

export const teamLogoSrc = (
  teamId: string,
  season: string,
  historical = false,
) => {
  const modern = NBA_TEAMS_BY_ID[teamId]?.logoSrc ?? `/nba-logos/${teamId}.png`;
  if (!historical) {
    return modern;
  }
  const historyId = getSeasonCell(teamId, season)?.historyId;
  if (historyId && historyId !== teamId) {
    return `/nba-logos/${historyId}.png`;
  }
  return modern;
};

export const getRosterPlayer = (
  teamId: string,
  season: string,
  playerId: string | null | undefined,
  sample: ComposerStatsSample = "regular",
): EveryTeamRosterPlayer | null => {
  if (!playerId) {
    return null;
  }
  const fromRoster = listRosterPlayers(teamId, season, sample).find(
    (player) => player.id === playerId,
  );
  if (fromRoster) {
    return fromRoster;
  }
  if (isBlankPersonId(playerId)) {
    const blank = getBlankPerson(playerId);
    return {
      id: playerId,
      name: blank?.name || "Blank",
      position: "G",
      depth: 99,
      headshotUrl: blank?.headshotUrl ?? "",
      pts: null,
      reb: null,
      ast: null,
      stl: null,
      blk: null,
    };
  }
  if (!isCoachId(playerId)) {
    return null;
  }
  const coach = getCoach(playerId);
  if (!coach || !coachMatchesTeam(coach, teamId)) {
    return null;
  }
  return {
    id: coach.id,
    name: coach.name,
    position: "HC",
    depth: 0,
    headshotUrl: coach.headshotUrl,
    pts: null,
    reb: null,
    ast: null,
    stl: null,
    blk: null,
  };
};

export const rosterHasPlayer = (
  teamId: string,
  season: string,
  playerId: string,
) => Boolean(getRosterPlayer(teamId, season, playerId));

export const historyLabel = (teamId: string, season: string) => {
  const cell = getSeasonCell(teamId, season);
  return cell?.historyName || NBA_TEAMS_BY_ID[teamId]?.name || teamId;
};

export const formatSeasonShort = (season: string) => {
  const [start, end] = season.split("-");
  if (!start || !end) {
    return season;
  }
  return `${start.slice(2)}–${end}`;
};

const positionGroup = (position: string): TierPlayer["positionGroup"] => {
  if (position === "C") {
    return "C";
  }
  if (position === "PG" || position === "SG" || position === "G") {
    return "G";
  }
  return "F";
};

const depthIndexFor = (season: string) => {
  if (depthIndexCache?.season === season) {
    return depthIndexCache.byId;
  }
  const byId = new Map<string, Array<{ teamId: string; depth: number }>>();
  NBA_TEAMS.forEach((team) => {
    rawRosterPlayers(team.id, season).forEach((player) => {
      const rows = byId.get(player.id) ?? [];
      rows.push({ teamId: team.id, depth: player.depth });
      byId.set(player.id, rows);
    });
  });
  depthIndexCache = { season, byId };
  return byId;
};

const STARTER_SLOTS = ["PG", "SG", "SF", "PF", "C"] as const;
export type StarterSlot = (typeof STARTER_SLOTS)[number];

/** Where a listed position sits on the PG–C line; generic G / F sit between. */
const SLOT_RANK: Record<string, number> = {
  PG: 0,
  G: 0.5,
  SG: 1,
  SF: 2,
  F: 2.5,
  PF: 3,
  C: 4,
};

/**
 * Give each starter one PG–C spot. Depth charts sometimes list two SGs and no
 * SF; the fewest, shortest moves win, and the taller player slides up.
 */
export const assignStarterSlots = (
  starters: Array<{ id: string; position: string; height: number }>,
): Map<string, StarterSlot> => {
  const five = starters.slice(0, STARTER_SLOTS.length);
  let best: { cost: number; tall: number; slots: number[] } | null = null;
  const walk = (slots: number[], cost: number, tall: number) => {
    const player = five[slots.length];
    if (!player) {
      if (
        !best ||
        cost < best.cost ||
        (cost === best.cost && tall > best.tall)
      ) {
        best = { cost, tall, slots };
      }
      return;
    }
    STARTER_SLOTS.forEach((_, slot) => {
      if (slots.includes(slot)) {
        return;
      }
      const gap = (SLOT_RANK[player.position] ?? 2) - slot;
      walk([...slots, slot], cost + gap * gap, tall + player.height * slot);
    });
  };
  walk([], 0, 0);
  const picked = (best as { slots: number[] } | null)?.slots ?? [];
  return new Map(
    picked.map((slot, index) => [five[index]!.id, STARTER_SLOTS[slot]!]),
  );
};

export const starterSlotForPlayer = (
  playerId: string,
  teamId: string,
  season = everyTeamCurrentSeason(),
): StarterSlot | null => {
  if (!loaded || !playerId) {
    return null;
  }
  if (starterSlotCache?.season !== season) {
    const byKey = new Map<string, StarterSlot>();
    NBA_TEAMS.forEach((team) => {
      const starters = rawRosterPlayers(team.id, season)
        .filter((player) => player.depth === 1)
        .map((player) => ({
          id: player.id,
          position: player.position,
          height: NBA_ACTIVE_PLAYERS_BY_ID[player.id]?.heightInches ?? 78,
        }));
      assignStarterSlots(starters).forEach((slot, id) =>
        byKey.set(`${team.id}:${id}`, slot),
      );
    });
    starterSlotCache = { season, byKey };
  }
  return starterSlotCache.byKey.get(`${teamId}:${playerId}`) ?? null;
};

/** ESPN depth-chart unit for a player: 1 = starter PG–C, 2+ backups, 99 extras. */
export const rosterDepthForPlayer = (
  playerId: string,
  teamId?: string | null,
  season = everyTeamCurrentSeason(),
): number | null => {
  if (!loaded || !playerId) {
    return null;
  }
  const rows = depthIndexFor(season).get(playerId);
  if (!rows?.length) {
    return null;
  }
  if (teamId) {
    const hit = rows.find((row) => row.teamId === teamId);
    if (hit) {
      return hit.depth;
    }
  }
  return rows[0]?.depth ?? null;
};

export const withRosterDepth = (
  players: TierPlayer[],
  season = everyTeamCurrentSeason(),
): TierPlayer[] => {
  if (!loaded) {
    return players;
  }
  return players.map((player) => {
    if (player.role === "coach" || player.depth != null) {
      return player;
    }
    const depth = rosterDepthForPlayer(player.id, player.team, season);
    if (depth == null) {
      return player;
    }
    const starterSlot = starterSlotForPlayer(player.id, player.team, season);
    return starterSlot
      ? { ...player, depth, starterSlot }
      : { ...player, depth };
  });
};

export const rosterAsTierPlayers = (
  teamId: string,
  season: string,
): TierPlayer[] => {
  const division = getDivisionForTeam(teamId) ?? "Pacific";
  const conference = getConferenceForTeam(teamId) ?? "West";
  return listRosterPlayers(teamId, season).map((player) => ({
    id: player.id,
    name: player.name,
    team: teamId,
    headshotUrl: player.headshotUrl,
    age: 25,
    heightInches: 78,
    displayHeight: "",
    position: (player.position as TierPlayer["position"]) || "F",
    positionGroup: positionGroup(player.position),
    division,
    conference,
    draftYear: null,
    draftRound: null,
    draftPick: null,
    country: null,
    experienceYears: 0,
    allStar: false,
    ppg: player.pts ?? 0,
    mpg: player.min ?? 0,
    depth: player.depth,
  }));
};

export type EveryTeamStatMetric =
  | "points"
  | "rebounds"
  | "assists"
  | "steals"
  | "blocks"
  | "turnovers"
  | "threes"
  | "fgPct"
  | "fg3Pct"
  | "ftPct"
  | "efgPct"
  | "tsPct"
  | "minutes"
  | "games"
  | "pra"
  | "stocks"
  | "per"
  | "usgPct"
  | "bpm"
  | "vorp"
  | "ws"
  | "ows"
  | "dws"
  | "wsPer48"
  | "obpm"
  | "dbpm"
  | "pace"
  | "offRtg"
  | "defRtg"
  | "netRtg"
  | "tovPct"
  | "orbPct"
  | "chargesDrawn"
  | "deflections"
  | "looseBallsRecovered"
  | "screenAssists"
  | "contestedShots"
  | "contestedShots2pt"
  | "contestedShots3pt"
  | "boxOuts"
  | "offBoxOuts"
  | "defBoxOuts"
  | "screenAstPts";

export const EVERY_TEAM_STAT_METRICS: Array<{
  id: EveryTeamStatMetric;
  label: string;
  percent?: boolean;
}> = [
  { id: "points", label: "PTS" },
  { id: "rebounds", label: "REB" },
  { id: "assists", label: "AST" },
  { id: "steals", label: "STL" },
  { id: "blocks", label: "BLK" },
  { id: "turnovers", label: "TOV" },
  { id: "threes", label: "3PM" },
  { id: "fgPct", label: "FG%", percent: true },
  { id: "fg3Pct", label: "3P%", percent: true },
  { id: "ftPct", label: "FT%", percent: true },
  { id: "efgPct", label: "eFG%", percent: true },
  { id: "tsPct", label: "TS%", percent: true },
  { id: "minutes", label: "MIN" },
  { id: "games", label: "GP" },
  { id: "pra", label: "PRA" },
  { id: "stocks", label: "STL+BLK" },
  { id: "per", label: "PER" },
  { id: "usgPct", label: "USG%", percent: true },
  { id: "bpm", label: "BPM" },
  { id: "vorp", label: "VORP" },
  { id: "ws", label: "WS" },
  { id: "ows", label: "OWS" },
  { id: "dws", label: "DWS" },
  { id: "wsPer48", label: "WS/48" },
  { id: "obpm", label: "OBPM" },
  { id: "dbpm", label: "DBPM" },
  { id: "pace", label: "PACE" },
  { id: "offRtg", label: "ORtg" },
  { id: "defRtg", label: "DRtg" },
  { id: "netRtg", label: "NRtg" },
  { id: "tovPct", label: "TOV%", percent: true },
  { id: "orbPct", label: "ORB%", percent: true },
  { id: "chargesDrawn", label: "Charges" },
  { id: "deflections", label: "Deflections" },
  { id: "looseBallsRecovered", label: "Loose balls" },
  { id: "screenAssists", label: "Screen AST" },
  { id: "contestedShots", label: "Contested" },
  { id: "contestedShots2pt", label: "C/S 2PT" },
  { id: "contestedShots3pt", label: "C/S 3PT" },
  { id: "boxOuts", label: "Box outs" },
  { id: "offBoxOuts", label: "Off box" },
  { id: "defBoxOuts", label: "Def box" },
  { id: "screenAstPts", label: "SA PTS" },
];

const METRIC_FIELDS: Partial<
  Record<EveryTeamStatMetric, keyof EveryTeamRosterPlayer>
> = {
  points: "pts",
  rebounds: "reb",
  assists: "ast",
  steals: "stl",
  blocks: "blk",
  turnovers: "tov",
  threes: "fg3m",
  fgPct: "fgPct",
  fg3Pct: "fg3Pct",
  ftPct: "ftPct",
  efgPct: "efgPct",
  tsPct: "tsPct",
  minutes: "min",
  games: "gp",
  per: "per",
  usgPct: "usgPct",
  bpm: "bpm",
  vorp: "vorp",
  ws: "ws",
  ows: "ows",
  dws: "dws",
  wsPer48: "wsPer48",
  obpm: "obpm",
  dbpm: "dbpm",
  pace: "pace",
  offRtg: "offRtg",
  defRtg: "defRtg",
  netRtg: "netRtg",
  tovPct: "tovPct",
  orbPct: "orbPct",
  chargesDrawn: "chargesDrawn",
  deflections: "deflections",
  looseBallsRecovered: "looseBallsRecovered",
  screenAssists: "screenAssists",
  contestedShots: "contestedShots",
  contestedShots2pt: "contestedShots2pt",
  contestedShots3pt: "contestedShots3pt",
  boxOuts: "boxOuts",
  offBoxOuts: "offBoxOuts",
  defBoxOuts: "defBoxOuts",
  screenAstPts: "screenAstPts",
};

export const parseEveryTeamStatMetric = (value: unknown): EveryTeamStatMetric =>
  EVERY_TEAM_STAT_METRICS.some((item) => item.id === value)
    ? (value as EveryTeamStatMetric)
    : "points";

export type EveryTeamStatRate = "per-game" | "totals" | "per-minute";

export const EVERY_TEAM_STAT_RATES: Array<{
  id: EveryTeamStatRate;
  label: string;
}> = [
  { id: "per-game", label: "Per game" },
  { id: "totals", label: "Totals" },
  { id: "per-minute", label: "Per minute" },
];

export const parseEveryTeamStatRate = (value: unknown): EveryTeamStatRate =>
  value === "totals" || value === "per-minute" ? value : "per-game";

const COUNTING_STAT_METRICS = new Set<EveryTeamStatMetric>([
  "points",
  "rebounds",
  "assists",
  "steals",
  "blocks",
  "turnovers",
  "threes",
  "pra",
  "stocks",
  "minutes",
  "chargesDrawn",
  "deflections",
  "looseBallsRecovered",
  "screenAssists",
  "contestedShots",
  "contestedShots2pt",
  "contestedShots3pt",
  "boxOuts",
  "offBoxOuts",
  "defBoxOuts",
  "screenAstPts",
]);

/** Percentages and advanced rates stay per-game; minutes has no per-minute form. */
export const everyTeamStatSupportsRate = (
  metric: EveryTeamStatMetric,
  rate: EveryTeamStatRate,
) => {
  if (rate === "per-game") {
    return true;
  }
  if (!COUNTING_STAT_METRICS.has(metric)) {
    return false;
  }
  return !(rate === "per-minute" && metric === "minutes");
};

export const isPercentStatMetric = (metric: EveryTeamStatMetric) =>
  Boolean(EVERY_TEAM_STAT_METRICS.find((item) => item.id === metric)?.percent);

export const scaleRosterStat = (
  value: number | null,
  player: EveryTeamRosterPlayer | null,
  metric: EveryTeamStatMetric,
  rate: EveryTeamStatRate = "per-game",
): number | null => {
  if (
    value == null ||
    !player ||
    rate === "per-game" ||
    !everyTeamStatSupportsRate(metric, rate)
  ) {
    return value;
  }
  if (rate === "totals") {
    const games = player.gp;
    if (games == null || games <= 0) {
      return null;
    }
    return value * games;
  }
  const minutes = player.min;
  if (minutes == null || minutes <= 0) {
    return null;
  }
  return value / minutes;
};

export const rosterStatValue = (
  player: EveryTeamRosterPlayer | null,
  metric: EveryTeamStatMetric,
  rate: EveryTeamStatRate = "per-game",
): number | null => {
  if (!player) {
    return null;
  }
  let raw: number | null = null;
  if (metric === "pra") {
    if (player.pts == null || player.reb == null || player.ast == null) {
      return null;
    }
    raw = roundStat(player.pts + player.reb + player.ast);
  } else if (metric === "stocks") {
    if (player.stl == null || player.blk == null) {
      return null;
    }
    raw = roundStat(player.stl + player.blk);
  } else {
    const field = METRIC_FIELDS[metric];
    if (!field) {
      return null;
    }
    const value = player[field];
    raw = typeof value === "number" ? value : null;
  }
  return scaleRosterStat(raw, player, metric, rate);
};

export const playerStatValue = (
  playerId: string,
  season: string,
  metric: EveryTeamStatMetric,
  teamId?: string | null,
  sample: ComposerStatsSample = "regular",
) => {
  const primary = rosterStatValue(
    playerRowForSeason(playerId, season, teamId, sample),
    metric,
  );
  if (primary != null) {
    return primary;
  }
  if (sample !== "regular") {
    return rosterStatValue(
      playerRowForSeason(playerId, season, teamId, "regular"),
      metric,
    );
  }
  return null;
};

/** Minutes-weighted roster average — team scoring/rates for tier grouping. */
export const teamStatValue = (
  teamId: string,
  season: string,
  metric: EveryTeamStatMetric,
  sample: ComposerStatsSample = "regular",
): number | null => {
  const rows = listRosterPlayers(teamId, season, sample)
    .map((player) => ({
      value: rosterStatValue(player, metric),
      minutes: player.min ?? 0,
    }))
    .filter((row) => row.value != null) as Array<{ value: number; minutes: number }>;
  if (!rows.length) {
    if (sample !== "regular") {
      return teamStatValue(teamId, season, metric, "regular");
    }
    return null;
  }
  const weight = rows.reduce((sum, row) => sum + Math.max(row.minutes, 1), 0);
  const total = rows.reduce(
    (sum, row) => sum + row.value * Math.max(row.minutes, 1),
    0,
  );
  const averaged = total / weight;
  return isPercentStatMetric(metric) ? Math.round(averaged * 1000) / 1000 : roundStat(averaged);
};

export const matchingTeamIds = (
  filters: {
    team?: string;
    division?: string;
    conference?: string;
  } = {},
): string[] => {
  const team = filters.team && filters.team !== "all" ? filters.team : null;
  const division =
    filters.division && filters.division !== "all" ? filters.division : null;
  const conference =
    filters.conference && filters.conference !== "all"
      ? filters.conference
      : null;
  return NBA_TEAMS.filter((item) => {
    if (team && item.id !== team) {
      return false;
    }
    if (division && getDivisionForTeam(item.id) !== division) {
      return false;
    }
    if (conference && getConferenceForTeam(item.id) !== conference) {
      return false;
    }
    return true;
  }).map((item) => item.id);
};

export const playerMatchesEveryTeamPosition = (
  playerPosition: string,
  wanted: string | null | undefined,
) => {
  if (!wanted || wanted === "all") {
    return true;
  }
  if (wanted === "Coach" || wanted === "HC") {
    return playerPosition === "HC";
  }
  if (playerPosition === wanted) {
    return true;
  }
  if (wanted === "G") {
    return (
      playerPosition === "PG" ||
      playerPosition === "SG" ||
      playerPosition === "G"
    );
  }
  if (wanted === "F") {
    return (
      playerPosition === "SF" ||
      playerPosition === "PF" ||
      playerPosition === "F"
    );
  }
  return false;
};

/**
 * Counting-stat qualifier: 60% of the team’s games
 * (50 in an 82-game season; 12 with 19 team games so far).
 */
export const EVERY_TEAM_LEADER_GP_FRACTION = 0.6;
export const EVERY_TEAM_SEASON_GAMES = 82;

/** ESPN shooting minute floors, prorated by team games / 82. */
export const EVERY_TEAM_SHOOTING_MINUTES = {
  fgPct: 300,
  ftPct: 125,
  fg3Pct: 82,
} as const;

export type EveryTeamShootingMetric = keyof typeof EVERY_TEAM_SHOOTING_MINUTES;

export const isEveryTeamShootingMetric = (
  metric: EveryTeamStatMetric,
): metric is EveryTeamShootingMetric => metric in EVERY_TEAM_SHOOTING_MINUTES;

export const everyTeamLeaderMinGp = (teamGames: number) =>
  teamGames > 0 ? Math.ceil(EVERY_TEAM_LEADER_GP_FRACTION * teamGames) : 0;

export const everyTeamLeaderMinMinutes = (
  fullSeasonMinutes: number,
  teamGames: number,
) =>
  teamGames > 0
    ? fullSeasonMinutes * (teamGames / EVERY_TEAM_SEASON_GAMES)
    : fullSeasonMinutes;

export const everyTeamScheduleGames = (
  players: Array<Pick<EveryTeamRosterPlayer, "gp">>,
) =>
  players.reduce((max, player) => {
    const gp = player.gp;
    return typeof gp === "number" && gp > max ? gp : max;
  }, 0);

export const everyTeamQualifiesForLeader = (
  player: Pick<EveryTeamRosterPlayer, "gp" | "min">,
  teamGames?: number | null,
  metric?: EveryTeamStatMetric,
) => {
  const schedule =
    teamGames != null && teamGames > 0 ? teamGames : player.gp ?? 0;
  if (metric && isEveryTeamShootingMetric(metric)) {
    if (player.gp == null || player.min == null) {
      return true;
    }
    if (player.gp <= 0 || player.min <= 0) {
      return false;
    }
    return (
      player.gp * player.min >=
      everyTeamLeaderMinMinutes(EVERY_TEAM_SHOOTING_MINUTES[metric], schedule)
    );
  }
  const gp = player.gp;
  if (gp == null) {
    return true;
  }
  if (gp <= 0) {
    return false;
  }
  return gp >= everyTeamLeaderMinGp(schedule || gp);
};

export const pickSeasonLeaders = (
  teamId: string,
  season: string,
  metric: EveryTeamStatMetric,
  sample: ComposerStatsSample = "regular",
  count = 1,
  rate: EveryTeamStatRate = "per-game",
  position?: string | null,
): EveryTeamRosterPlayer[] => {
  const roster = listRosterPlayers(teamId, season, sample);
  const teamGames = hasLiveCountingOverlay()
    ? everyTeamScheduleGames(roster)
    : 0;
  const ranked = roster
    .map((player) => ({
      player,
      value: rosterStatValue(player, metric, rate),
    }))
    .filter(
      (row): row is { player: EveryTeamRosterPlayer; value: number } =>
        row.value != null &&
        everyTeamQualifiesForLeader(row.player, teamGames, metric) &&
        playerMatchesEveryTeamPosition(row.player.position, position),
    )
    .sort(
      (left, right) =>
        right.value - left.value ||
        left.player.depth - right.player.depth ||
        left.player.name.localeCompare(right.player.name),
    );
  return ranked.slice(0, Math.max(0, count)).map((row) => row.player);
};

export const pickSeasonLeader = (
  teamId: string,
  season: string,
  metric: EveryTeamStatMetric,
  sample: ComposerStatsSample = "regular",
  rate: EveryTeamStatRate = "per-game",
  position?: string | null,
): EveryTeamRosterPlayer | null =>
  pickSeasonLeaders(teamId, season, metric, sample, 1, rate, position)[0] ??
  null;

export const roundStat = (value: number) => Math.round(value * 10) / 10;

export const formatRosterStat = (
  player: EveryTeamRosterPlayer | null,
  metric: EveryTeamStatMetric,
  rate: EveryTeamStatRate = "per-game",
) => {
  const compact = formatEveryTeamCellStat(player, metric, rate);
  if (!compact) {
    return "No stats";
  }
  return compact;
};

/** Short cell lockup: `27.7 PTS`, `2115 PTS`, `0.94 PTS/MIN`. Empty when the row has no number. */
export const formatEveryTeamCellStat = (
  player: EveryTeamRosterPlayer | null,
  metric: EveryTeamStatMetric,
  rate: EveryTeamStatRate = "per-game",
) => {
  const value = rosterStatValue(player, metric, rate);
  if (value == null) {
    return "";
  }
  const label =
    EVERY_TEAM_STAT_METRICS.find((item) => item.id === metric)?.label ?? metric;
  if (isPercentStatMetric(metric)) {
    return `${(value * 100).toFixed(1)}% ${label}`;
  }
  if (metric === "games") {
    return `${Math.round(value)} ${label}`;
  }
  if (rate === "totals" && everyTeamStatSupportsRate(metric, rate)) {
    return `${Math.round(value)} ${label}`;
  }
  if (rate === "per-minute" && everyTeamStatSupportsRate(metric, rate)) {
    return `${value.toFixed(2)} ${label}/MIN`;
  }
  return `${value.toFixed(1)} ${label}`;
};
