import type { ComposerStatsSample } from "../instagramComposer/composerStatsSample";
import { splitBalancedTitle } from "../instagramComposer/titleLayout";
import { DIVISIONS, getDivisionForTeam } from "../lib/divisions";
import { NBA_TEAMS, type NbaTeam } from "../standingsComposer/teams";
import { DEFAULT_BRAND } from "../standingsComposer/rankingState";
import {
  EVERY_TEAM_SHOOTING_MINUTES,
  EVERY_TEAM_STAT_METRICS,
  everyTeamLeaderMinGp,
  everyTeamLeaderMinMinutes,
  everyTeamStatSupportsRate,
  isEveryTeamShootingMetric,
  getRosterPlayer,
  pickSeasonLeader,
  pickSeasonLeaders,
  playerMatchesEveryTeamPosition,
  rosterHasPlayer,
  rosterStatValue,
  seasonForTeam,
  type EveryTeamStatMetric,
  type EveryTeamStatRate,
  type LiveCountingStats,
} from "./historicalRosters";

export { DEFAULT_BRAND };

/** City / location labels used for alphabetical slot order. */
export const EVERY_TEAM_CITY: Record<string, string> = {
  ATL: "Atlanta",
  BOS: "Boston",
  BKN: "Brooklyn",
  CHA: "Charlotte",
  CHI: "Chicago",
  CLE: "Cleveland",
  DAL: "Dallas",
  DEN: "Denver",
  DET: "Detroit",
  GSW: "Golden State",
  HOU: "Houston",
  IND: "Indiana",
  LAC: "LA Clippers",
  LAL: "Los Angeles Lakers",
  MEM: "Memphis",
  MIA: "Miami",
  MIL: "Milwaukee",
  MIN: "Minnesota",
  NOP: "New Orleans",
  NYK: "New York",
  OKC: "Oklahoma City",
  ORL: "Orlando",
  PHI: "Philadelphia",
  PHX: "Phoenix",
  POR: "Portland",
  SAC: "Sacramento",
  SAS: "San Antonio",
  TOR: "Toronto",
  UTA: "Utah",
  WAS: "Washington",
};

export const EVERY_TEAM_ORDER: NbaTeam[] = [...NBA_TEAMS].sort((a, b) => {
  const left = EVERY_TEAM_CITY[a.id] ?? a.name;
  const right = EVERY_TEAM_CITY[b.id] ?? b.name;
  return left.localeCompare(right);
});

export const EVERY_TEAM_COUNT = EVERY_TEAM_ORDER.length;
export const EVERY_TEAM_COLS = 5;
export const EVERY_TEAM_ROWS = 6;

export const DEFAULT_EVERY_TEAM_TITLE =
  "MOST DISAPPOINTING PLAYER ON EVERY NBA TEAM";

export type EveryTeamSlots = Array<string | null>;

export const createEmptyEveryTeamSlots = (): EveryTeamSlots =>
  Array.from({ length: EVERY_TEAM_COUNT }, () => null);

export const isEveryTeamSlots = (value: unknown): value is EveryTeamSlots =>
  Array.isArray(value) &&
  value.length === EVERY_TEAM_COUNT &&
  value.every((slot) => slot === null || typeof slot === "string");

export type EveryTeamMode = "unranked" | "ranked";
export type EveryTeamGridGroup = "none" | "conference" | "division";

export const parseEveryTeamGridGroup = (value: unknown): EveryTeamGridGroup =>
  value === "conference" || value === "division" ? value : "none";

export const groupedEveryTeamOrder = (
  group: EveryTeamGridGroup,
): NbaTeam[] => {
  if (group === "conference") {
    return [
      ...EVERY_TEAM_ORDER.filter((team) => team.conference === "East"),
      ...EVERY_TEAM_ORDER.filter((team) => team.conference === "West"),
    ];
  }
  if (group === "division") {
    return DIVISIONS.flatMap((division) =>
      EVERY_TEAM_ORDER.filter((team) => getDivisionForTeam(team.id) === division),
    );
  }
  return EVERY_TEAM_ORDER;
};

export const everyTeamBreakAfterRows = (
  group: EveryTeamGridGroup,
): number[] => {
  if (group === "conference") {
    return [2];
  }
  if (group === "division") {
    return [0, 1, 2, 3, 4];
  }
  return [];
};

export interface EveryTeamDraft {
  brand: string;
  title: string;
  slots: EveryTeamSlots;
  showBa?: boolean;
  ranked?: boolean;
  rankedOrder?: string[];
  showNames?: boolean;
  showHistoricalLogos?: boolean;
  season?: string;
  cellSeasons?: Record<string, string>;
  duo?: boolean;
  partners?: EveryTeamSlots;
  gridGroup?: EveryTeamGridGroup;
}

export const createDefaultRankedOrder = (): string[] =>
  EVERY_TEAM_ORDER.map((team) => team.id);

export const isRankedOrder = (value: unknown): value is string[] => {
  if (!Array.isArray(value) || value.length !== EVERY_TEAM_COUNT) {
    return false;
  }
  const allowed = new Set(EVERY_TEAM_ORDER.map((team) => team.id));
  const seen = new Set<string>();
  return value.every((id) => {
    if (typeof id !== "string" || !allowed.has(id) || seen.has(id)) {
      return false;
    }
    seen.add(id);
    return true;
  });
};

export const normalizeRankedOrder = (value: unknown): string[] => {
  if (isRankedOrder(value)) {
    return value;
  }
  const allowed = new Set(EVERY_TEAM_ORDER.map((team) => team.id));
  const seen = new Set<string>();
  const next: string[] = [];
  if (Array.isArray(value)) {
    value.forEach((id) => {
      if (typeof id === "string" && allowed.has(id) && !seen.has(id)) {
        seen.add(id);
        next.push(id);
      }
    });
  }
  EVERY_TEAM_ORDER.forEach((team) => {
    if (!seen.has(team.id)) {
      next.push(team.id);
    }
  });
  return next;
};

export const slotIndexForTeam = (teamId: string) =>
  EVERY_TEAM_ORDER.findIndex((team) => team.id === teamId);

export const displayedTeams = (
  ranked: boolean,
  rankedOrder: string[] = createDefaultRankedOrder(),
  gridGroup: EveryTeamGridGroup = "none",
): NbaTeam[] => {
  if (!ranked) {
    return groupedEveryTeamOrder(gridGroup);
  }
  return normalizeRankedOrder(rankedOrder).map(
    (id) => EVERY_TEAM_ORDER[slotIndexForTeam(id)]!,
  );
};

export const swapRankedOrder = (
  rankedOrder: string[],
  fromIndex: number,
  toIndex: number,
): string[] => {
  const order = normalizeRankedOrder(rankedOrder);
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= order.length ||
    toIndex >= order.length
  ) {
    return order;
  }
  const next = order.slice();
  const fromId = next[fromIndex]!;
  next[fromIndex] = next[toIndex]!;
  next[toIndex] = fromId;
  return next;
};

/** Move a team to a rank; everyone between that slot and the origin shifts. */
export const insertRankedOrder = (
  rankedOrder: string[],
  fromIndex: number,
  toIndex: number,
): string[] => {
  const order = normalizeRankedOrder(rankedOrder);
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= order.length ||
    toIndex >= order.length
  ) {
    return order;
  }
  const next = order.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved!);
  return next;
};

export const isEveryTeamDraft = (value: unknown): value is EveryTeamDraft =>
  Boolean(
    value &&
      typeof value === "object" &&
      typeof (value as EveryTeamDraft).brand === "string" &&
      typeof (value as EveryTeamDraft).title === "string" &&
      isEveryTeamSlots((value as EveryTeamDraft).slots),
  );

export const teamAtSlot = (
  index: number,
  ranked = false,
  rankedOrder: string[] = createDefaultRankedOrder(),
): NbaTeam | null => displayedTeams(ranked, rankedOrder)[index] ?? null;

export const assignPlayer = (
  slots: EveryTeamSlots,
  index: number,
  playerId: string,
): EveryTeamSlots => {
  if (index < 0 || index >= EVERY_TEAM_COUNT || !playerId) {
    return slots;
  }
  const next = slots.slice();
  const previous = next.indexOf(playerId);
  if (previous >= 0 && previous !== index) {
    next[previous] = null;
  }
  next[index] = playerId;
  return next;
};

export const assignPlayerToTeam = (
  slots: EveryTeamSlots,
  teamId: string,
  playerId: string,
): EveryTeamSlots => assignPlayer(slots, slotIndexForTeam(teamId), playerId);

export const clearEveryTeamTeam = (
  slots: EveryTeamSlots,
  teamId: string,
): EveryTeamSlots => clearEveryTeamSlot(slots, slotIndexForTeam(teamId));

export const clearEveryTeamSlot = (
  slots: EveryTeamSlots,
  index: number,
): EveryTeamSlots => {
  if (index < 0 || index >= EVERY_TEAM_COUNT) {
    return slots;
  }
  const next = slots.slice();
  next[index] = null;
  return next;
};

export const nextEmptyEveryTeamSlot = (
  slots: EveryTeamSlots,
  fromIndex: number,
  ranked = false,
  rankedOrder: string[] = createDefaultRankedOrder(),
): number | null => {
  const teams = displayedTeams(ranked, rankedOrder);
  for (let step = 1; step <= EVERY_TEAM_COUNT; step += 1) {
    const index = (fromIndex + step) % EVERY_TEAM_COUNT;
    const team = teams[index];
    if (!team) {
      continue;
    }
    const slotIndex = slotIndexForTeam(team.id);
    if (slotIndex >= 0 && !slots[slotIndex]) {
      return index;
    }
  }
  return null;
};

export const usedEveryTeamLabels = (
  slots: EveryTeamSlots,
  activeIndex: number | null,
  ranked = false,
  rankedOrder: string[] = createDefaultRankedOrder(),
  partners?: EveryTeamSlots,
): Record<string, string> => {
  const labels: Record<string, string> = {};
  const teams = displayedTeams(ranked, rankedOrder);
  const activeTeamId =
    activeIndex != null ? teams[activeIndex]?.id ?? null : null;
  const mark = (id: string | null, index: number, seat: "a" | "b") => {
    if (!id) {
      return;
    }
    const team = EVERY_TEAM_ORDER[index];
    const tag = seat === "b" ? "Duo" : team?.id ?? "Used";
    labels[id] =
      team?.id && team.id === activeTeamId
        ? seat === "b"
          ? "This duo"
          : "This slot"
        : tag;
  };
  slots.forEach((id, index) => mark(id, index, "a"));
  partners?.forEach((id, index) => mark(id, index, "b"));
  return labels;
};

export type EveryTeamSeat = "a" | "b";

export const assignEveryTeamSeat = (
  slots: EveryTeamSlots,
  partners: EveryTeamSlots,
  teamId: string,
  playerId: string,
  seat: EveryTeamSeat = "a",
): { slots: EveryTeamSlots; partners: EveryTeamSlots } => {
  const index = slotIndexForTeam(teamId);
  if (index < 0 || !playerId) {
    return { slots, partners };
  }
  const nextSlots = slots.map((id) => (id === playerId ? null : id));
  const nextPartners = partners.map((id) => (id === playerId ? null : id));
  if (seat === "b") {
    nextPartners[index] = playerId;
  } else {
    nextSlots[index] = playerId;
  }
  return { slots: nextSlots, partners: nextPartners };
};

export const clearEveryTeamSeat = (
  slots: EveryTeamSlots,
  partners: EveryTeamSlots,
  teamId: string,
  seat: EveryTeamSeat = "a",
): { slots: EveryTeamSlots; partners: EveryTeamSlots } => {
  if (seat === "b") {
    return {
      slots,
      partners: clearEveryTeamTeam(partners, teamId),
    };
  }
  return {
    slots: clearEveryTeamTeam(slots, teamId),
    partners,
  };
};

export const pruneSlotsToSeasons = (
  slots: EveryTeamSlots,
  boardSeason: string,
  cellSeasons: Record<string, string> = {},
): EveryTeamSlots =>
  slots.map((playerId, index) => {
    if (!playerId) {
      return null;
    }
    const team = EVERY_TEAM_ORDER[index];
    if (!team) {
      return null;
    }
    return rosterHasPlayer(
      team.id,
      seasonForTeam(team.id, boardSeason, cellSeasons),
      playerId,
    )
      ? playerId
      : null;
  });

export const rankedMetricValues = (
  rankedOrder: string[],
  slots: EveryTeamSlots,
  boardSeason: string,
  cellSeasons: Record<string, string> = {},
  metric: EveryTeamStatMetric,
  sample: ComposerStatsSample = "regular",
  rate: EveryTeamStatRate = "per-game",
): Array<number | null> =>
  normalizeRankedOrder(rankedOrder).map((teamId) => {
    const player = getRosterPlayer(
      teamId,
      seasonForTeam(teamId, boardSeason, cellSeasons),
      slots[slotIndexForTeam(teamId)] ?? null,
      sample,
    );
    return rosterStatValue(player, metric, rate);
  });

export const autoSortRankedOrder = (
  rankedOrder: string[],
  metricValues: Array<number | null>,
): { order: string[]; ranked: number; held: number } => {
  const order = normalizeRankedOrder(rankedOrder);
  const entries = order.map((teamId, index) => ({
    teamId,
    index,
    value: metricValues[index] ?? null,
  }));
  const scored = entries.filter((entry) => entry.value != null);
  const held = entries.filter((entry) => entry.value == null);
  scored.sort(
    (left, right) =>
      (right.value as number) - (left.value as number) || left.index - right.index,
  );
  return {
    order: [...scored, ...held].map((entry) => entry.teamId),
    ranked: scored.length,
    held: held.length,
  };
};

export const autoSortMetricLabel = (
  metric: EveryTeamStatMetric,
  rate: EveryTeamStatRate = "per-game",
) => {
  const base =
    EVERY_TEAM_STAT_METRICS.find((item) => item.id === metric)?.label ?? metric;
  if (rate === "totals" && everyTeamStatSupportsRate(metric, rate)) {
    return `${base} total`;
  }
  if (rate === "per-minute" && everyTeamStatSupportsRate(metric, rate)) {
    return `${base}/MIN`;
  }
  return base;
};

export const autoFillEveryTeamSlots = (
  boardSeason: string,
  cellSeasons: Record<string, string> = {},
  metric: EveryTeamStatMetric = "points",
  sample: ComposerStatsSample = "regular",
  rate: EveryTeamStatRate = "per-game",
  position?: string | null,
): EveryTeamSlots =>
  EVERY_TEAM_ORDER.map(
    (team) =>
      pickSeasonLeader(
        team.id,
        seasonForTeam(team.id, boardSeason, cellSeasons),
        metric,
        sample,
        rate,
        position,
      )?.id ?? null,
  );

export const autoFillEveryTeamPartners = (
  occupied: EveryTeamSlots,
  boardSeason: string,
  cellSeasons: Record<string, string> = {},
  metric: EveryTeamStatMetric = "points",
  sample: ComposerStatsSample = "regular",
  rate: EveryTeamStatRate = "per-game",
  position?: string | null,
): EveryTeamSlots =>
  EVERY_TEAM_ORDER.map((team, index) => {
    const skip = occupied[index];
    const leaders = pickSeasonLeaders(
      team.id,
      seasonForTeam(team.id, boardSeason, cellSeasons),
      metric,
      sample,
      2,
      rate,
      position,
    );
    return leaders.find((player) => player.id !== skip)?.id ?? null;
  });

export type EveryTeamNightMetric = "pts" | "pra";

const nightScore = (
  stats: { pts: string; reb: string; ast: string },
  metric: EveryTeamNightMetric,
) => {
  const pts = Number.parseFloat(stats.pts) || 0;
  if (metric === "pts") {
    return pts;
  }
  return pts + (Number.parseFloat(stats.reb) || 0) + (Number.parseFloat(stats.ast) || 0);
};

/** One-click fill: that night’s high-PTS or PRA on each team that played. */
export const fillEveryTeamFromNight = (
  slots: EveryTeamSlots,
  standouts: Array<{
    athleteId: string;
    teamId: string;
    game: { stats: { pts: string; reb: string; ast: string } };
  }>,
  metric: EveryTeamNightMetric = "pts",
  position?: string | null,
  boardSeason?: string,
): { slots: EveryTeamSlots; filled: number } => {
  const best = new Map<string, { id: string; score: number }>();
  for (const row of standouts) {
    if (position) {
      const rostered = getRosterPlayer(
        row.teamId,
        boardSeason ?? "",
        row.athleteId,
      );
      if (
        !playerMatchesEveryTeamPosition(rostered?.position ?? "", position)
      ) {
        continue;
      }
    }
    const score = nightScore(row.game.stats, metric);
    const prev = best.get(row.teamId);
    if (!prev || score > prev.score) {
      best.set(row.teamId, { id: row.athleteId, score });
    }
  }
  let filled = 0;
  const next = slots.slice();
  EVERY_TEAM_ORDER.forEach((team, index) => {
    const pick = best.get(team.id);
    if (!pick) {
      return;
    }
    next[index] = pick.id;
    filled += 1;
  });
  return { slots: next, filled };
};

type RangeBoxStats = {
  pts: string;
  reb: string;
  ast: string;
  stl?: string;
  blk?: string;
  tov?: string;
  min?: string;
  fg?: string;
  three?: string;
  ft?: string;
};

type RangeBoxRow = {
  athleteId: string;
  teamId: string;
  games?: number;
  game: { stats: RangeBoxStats };
};

const boxNumber = (value: string | undefined) => {
  const parsed = Number.parseFloat(value ?? "");
  return Number.isFinite(parsed) ? parsed : 0;
};

const boxMakes = (value: string | undefined) => {
  const made = Number.parseFloat(String(value ?? "0-0").split("-")[0] ?? "");
  return Number.isFinite(made) ? made : 0;
};

const boxPct = (value: string | undefined) => {
  const [madeRaw, attRaw] = String(value ?? "0-0").split("-");
  const made = Number.parseFloat(madeRaw ?? "");
  const att = Number.parseFloat(attRaw ?? "");
  if (!Number.isFinite(made) || !Number.isFinite(att) || att <= 0) {
    return null;
  }
  return made / att;
};

export const boxScoreMetricValue = (
  stats: RangeBoxStats,
  metric: EveryTeamStatMetric,
  games = 1,
): number | null => {
  if (metric === "points") {
    return boxNumber(stats.pts);
  }
  if (metric === "rebounds") {
    return boxNumber(stats.reb);
  }
  if (metric === "assists") {
    return boxNumber(stats.ast);
  }
  if (metric === "steals") {
    return boxNumber(stats.stl);
  }
  if (metric === "blocks") {
    return boxNumber(stats.blk);
  }
  if (metric === "turnovers") {
    return boxNumber(stats.tov);
  }
  if (metric === "minutes") {
    return boxNumber(stats.min);
  }
  if (metric === "games") {
    return games;
  }
  if (metric === "threes") {
    return boxMakes(stats.three);
  }
  if (metric === "pra") {
    return boxNumber(stats.pts) + boxNumber(stats.reb) + boxNumber(stats.ast);
  }
  if (metric === "stocks") {
    return boxNumber(stats.stl) + boxNumber(stats.blk);
  }
  if (metric === "fgPct") {
    return boxPct(stats.fg);
  }
  if (metric === "fg3Pct") {
    return boxPct(stats.three);
  }
  if (metric === "ftPct") {
    return boxPct(stats.ft);
  }
  return null;
};

export const liveCountingFromRangeRow = (row: RangeBoxRow): LiveCountingStats => ({
  gp: Math.max(1, row.games ?? 1),
  min: boxNumber(row.game.stats.min) || null,
  pts: boxNumber(row.game.stats.pts),
  reb: boxNumber(row.game.stats.reb),
  ast: boxNumber(row.game.stats.ast),
  stl: row.game.stats.stl != null ? boxNumber(row.game.stats.stl) : null,
  blk: row.game.stats.blk != null ? boxNumber(row.game.stats.blk) : null,
  tov: row.game.stats.tov != null ? boxNumber(row.game.stats.tov) : null,
  fg3m: boxMakes(row.game.stats.three),
  fgPct: boxPct(row.game.stats.fg),
  fg3Pct: boxPct(row.game.stats.three),
  ftPct: boxPct(row.game.stats.ft),
});

export const liveCountingFromRangeRows = (
  rows: RangeBoxRow[],
): Map<string, LiveCountingStats> => {
  const byId = new Map<string, LiveCountingStats>();
  for (const row of rows) {
    if (!row.athleteId) {
      continue;
    }
    byId.set(row.athleteId, liveCountingFromRangeRow(row));
  }
  return byId;
};

export const scaleBoxScoreStat = (
  value: number | null,
  stats: RangeBoxStats,
  metric: EveryTeamStatMetric,
  rate: EveryTeamStatRate = "per-game",
  games = 1,
): number | null => {
  if (
    value == null ||
    rate === "per-game" ||
    !everyTeamStatSupportsRate(metric, rate)
  ) {
    return value;
  }
  if (rate === "totals") {
    return metric === "games" ? value : value * games;
  }
  const minutes = boxNumber(stats.min);
  if (minutes <= 0) {
    return null;
  }
  return value / minutes;
};

export const fillEveryTeamFromRange = (
  slots: EveryTeamSlots,
  rows: RangeBoxRow[],
  metric: EveryTeamStatMetric,
  rate: EveryTeamStatRate = "per-game",
  position?: string | null,
  boardSeason?: string,
): { slots: EveryTeamSlots; filled: number } => {
  const teamGames = new Map<string, number>();
  for (const row of rows) {
    if (typeof row.games === "number" && row.games > 0) {
      teamGames.set(
        row.teamId,
        Math.max(teamGames.get(row.teamId) ?? 0, row.games),
      );
    }
  }
  const best = new Map<string, { id: string; score: number }>();
  for (const row of rows) {
    const teamG = teamGames.get(row.teamId) ?? row.games ?? 0;
    if (isEveryTeamShootingMetric(metric)) {
      const gp = row.games ?? 0;
      const min = boxNumber(row.game.stats.min);
      if (
        gp > 0 &&
        min > 0 &&
        gp * min <
          everyTeamLeaderMinMinutes(EVERY_TEAM_SHOOTING_MINUTES[metric], teamG)
      ) {
        continue;
      }
    } else if (
      typeof row.games === "number" &&
      row.games < everyTeamLeaderMinGp(teamG)
    ) {
      continue;
    }
    if (position) {
      const rostered = getRosterPlayer(
        row.teamId,
        boardSeason ?? "",
        row.athleteId,
      );
      if (
        !playerMatchesEveryTeamPosition(rostered?.position ?? "", position)
      ) {
        continue;
      }
    }
    const raw = boxScoreMetricValue(
      row.game.stats,
      metric,
      row.games ?? 1,
    );
    const score = scaleBoxScoreStat(
      raw,
      row.game.stats,
      metric,
      rate,
      row.games ?? 1,
    );
    if (score == null) {
      continue;
    }
    const prev = best.get(row.teamId);
    if (!prev || score > prev.score) {
      best.set(row.teamId, { id: row.athleteId, score });
    }
  }
  let filled = 0;
  const next = slots.slice();
  EVERY_TEAM_ORDER.forEach((team, index) => {
    const pick = best.get(team.id);
    if (!pick) {
      return;
    }
    next[index] = pick.id;
    filled += 1;
  });
  return { slots: next, filled };
};

export const rankedRangeMetricValues = (
  rankedOrder: string[],
  slots: EveryTeamSlots,
  rows: RangeBoxRow[],
  metric: EveryTeamStatMetric,
  rate: EveryTeamStatRate = "per-game",
): Array<number | null> => {
  const byId = new Map(rows.map((row) => [row.athleteId, row]));
  return normalizeRankedOrder(rankedOrder).map((teamId) => {
    const playerId = slots[slotIndexForTeam(teamId)];
    if (!playerId) {
      return null;
    }
    const row = byId.get(playerId);
    if (!row) {
      return null;
    }
    return scaleBoxScoreStat(
      boxScoreMetricValue(row.game.stats, metric, row.games ?? 1),
      row.game.stats,
      metric,
      rate,
      row.games ?? 1,
    );
  });
};

export const fillEveryTeamPartnersFromNight = (
  partners: EveryTeamSlots,
  occupied: EveryTeamSlots,
  standouts: Array<{
    athleteId: string;
    teamId: string;
    game: { stats: { pts: string; reb: string; ast: string } };
  }>,
  metric: EveryTeamNightMetric = "pts",
  position?: string | null,
  boardSeason?: string,
): { partners: EveryTeamSlots; filled: number } => {
  const ranked = new Map<string, Array<{ id: string; score: number }>>();
  for (const row of standouts) {
    if (
      position &&
      !playerMatchesEveryTeamPosition(
        getRosterPlayer(row.teamId, boardSeason ?? "", row.athleteId)
          ?.position ?? "",
        position,
      )
    ) {
      continue;
    }
    const score = nightScore(row.game.stats, metric);
    const list = ranked.get(row.teamId) ?? [];
    list.push({ id: row.athleteId, score });
    ranked.set(row.teamId, list);
  }
  let filled = 0;
  const next = partners.slice();
  EVERY_TEAM_ORDER.forEach((team, index) => {
    const skip = occupied[index];
    const pick = (ranked.get(team.id) ?? [])
      .sort((left, right) => right.score - left.score)
      .find((row) => row.id !== skip);
    if (!pick) {
      return;
    }
    next[index] = pick.id;
    filled += 1;
  });
  return { partners: next, filled };
};

/** Second face per team for a date range — the next-best line after the leader. */
export const fillEveryTeamPartnersFromRange = (
  partners: EveryTeamSlots,
  occupied: EveryTeamSlots,
  rows: RangeBoxRow[],
  metric: EveryTeamStatMetric,
  rate: EveryTeamStatRate = "per-game",
  position?: string | null,
  boardSeason?: string,
) => {
  const taken = new Set(occupied.filter(Boolean));
  return fillEveryTeamFromRange(
    partners,
    rows.filter((row) => !taken.has(row.athleteId)),
    metric,
    rate,
    position,
    boardSeason,
  );
};

export const everyTeamCaptionNames = (
  slots: EveryTeamSlots,
  season: string,
  cellSeasons: Record<string, string> | undefined,
  ranked: boolean,
  rankedOrder: string[],
  partners?: EveryTeamSlots,
) =>
  displayedTeams(ranked, rankedOrder)
    .map((team) => {
      const shown = getRosterPlayer(
        team.id,
        seasonForTeam(team.id, season, cellSeasons),
        slots[slotIndexForTeam(team.id)] ?? null,
      );
      const partner = getRosterPlayer(
        team.id,
        seasonForTeam(team.id, season, cellSeasons),
        partners?.[slotIndexForTeam(team.id)] ?? null,
      );
      if (shown && partner) {
        return `${shown.name} / ${partner.name}`;
      }
      return shown?.name ?? partner?.name ?? "";
    })
    .filter(Boolean);

export const splitEveryTeamTitle = (title: string): string[] =>
  splitBalancedTitle(title, DEFAULT_EVERY_TEAM_TITLE);

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

export const exportEveryTeamFilename = (title: string) => {
  const stem = slugify(title) || "every-nba-team";
  return `${stem}.png`;
};
