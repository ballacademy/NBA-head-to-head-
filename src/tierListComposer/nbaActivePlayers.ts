import scoring from "../../data/nba-active-tier-player-scoring.json";
import catalog from "../../data/nba-active-tier-players.json";
import { getBlankPerson } from "../instagramComposer/blankPerson";
import { getCoach } from "../instagramComposer/nbaCoaches";
import {
  CONFERENCES,
  DIVISIONS,
  getConferenceForTeam,
  type Conference,
} from "../lib/divisions";
import type { Division } from "../lib/types";
import { playerNicknameHaystack } from "../instagramComposer/playerNicknames";
import { NBA_TEAMS, NBA_TEAMS_BY_ID } from "../standingsComposer/teams";

export type PlayerPosition = "PG" | "SG" | "SF" | "PF" | "C" | "G" | "F" | "HC";
export type PlayerPositionGroup = "G" | "F" | "C";

export interface TierPlayer {
  id: string;
  name: string;
  team: string;
  headshotUrl: string;
  age: number;
  heightInches: number;
  displayHeight: string;
  position: PlayerPosition;
  positionGroup: PlayerPositionGroup;
  division: Division;
  conference: Conference;
  draftYear: number | null;
  draftRound: number | null;
  draftPick: number | null;
  country: string | null;
  experienceYears: number;
  allStar: boolean;
  /** Points per game in the active stats window; catalog seed is 2026-27 ESPN Regular. */
  ppg: number;
  /** Minutes per game in the active stats window; 0 when the window has no row. */
  mpg?: number;
  /** Depth-chart unit (1 = starter) when the roster is a season depth chart. */
  depth?: number;
  /** Depth-chart starters only: the one PG–C spot they hold for their team. */
  starterSlot?: PlayerPosition;
  /** Head coaches in the pyramid / player-tier pickers. */
  role?: "coach";
  /** Franchises a coach has led since 2019-20. */
  coachTeams?: string[];
  /** Past-roster player with no age / height / draft / country on file. */
  bioUnknown?: boolean;
}

type HeadshotFallback = {
  id: string;
  name: string;
  team: string;
  source: string;
  url: string;
};

type CatalogFile = {
  description: string;
  source: string;
  headshotCdn: string;
  playerCount: number;
  players: Array<
    Omit<TierPlayer, "conference" | "ppg"> & {
      conference?: Conference;
    }
  >;
  headshotFallbacks?: HeadshotFallback[];
};

type ScoringFile = {
  season: string;
  source: string;
  metric: string;
  byEspnId: Record<string, number>;
};

const data = catalog as CatalogFile;
const scoringData = scoring as ScoringFile;

export const NBA_ACTIVE_PLAYERS: TierPlayer[] = data.players.map((player) => ({
  ...player,
  conference:
    player.conference ??
    getConferenceForTeam(player.team) ??
    NBA_TEAMS_BY_ID[player.team]?.conference ??
    "East",
  ppg: scoringData.byEspnId[player.id] ?? 0,
}));
export const NBA_ACTIVE_PLAYER_COUNT = data.playerCount;
export const NBA_HEADSHOT_CDN = data.headshotCdn;
export const NBA_ROSTER_SOURCE = data.source;
export const NBA_HEADSHOT_FALLBACKS = data.headshotFallbacks ?? [];
/** ESPN 2026-27 Regular Season PPG (by-athlete, isqualified=false). */
export const PLAYER_SCORING_SEASON = scoringData.season;
export const PLAYER_SCORING_SOURCE = scoringData.source;
export const PLAYER_SCORING_METRIC = "pointsPerGame";
export const PLAYER_SORT_KEY = "ddgm:tier-list-player-sort";
export const PLAYER_FILTERS_KEY = "ddgm:tier-list-player-filters";
export type PlayerPickerSort = "name" | "points" | "depth";

export const parsePlayerPickerSort = (value: unknown): PlayerPickerSort =>
  value === "points" || value === "depth" ? value : "name";

export const isComposerHeadshotUrl = (url: string) =>
  url.startsWith("https://a.espncdn.com/i/headshots/") ||
  url.startsWith("/composer-headshots/");

export const NBA_ACTIVE_PLAYERS_BY_ID: Record<string, TierPlayer> =
  Object.fromEntries(NBA_ACTIVE_PLAYERS.map((player) => [player.id, player]));

export const getPlayer = (id: string | null | undefined): TierPlayer | null =>
  (id && NBA_ACTIVE_PLAYERS_BY_ID[id]) || getCoach(id) || getBlankPerson(id);

export const ALL_PLAYER_FILTER = "all";
export const UNDRAFTED_FILTER = "undrafted";
export const INTERNATIONAL_FILTER = "international";
export const ALL_STAR_FILTER = "all-star";
export const NEVER_ALL_STAR_FILTER = "never";
export const LOTTERY_FILTER = "lottery";
export const NON_LOTTERY_FILTER = "non-lottery";

export interface NumberRange {
  min: number;
  max: number;
}

export type PlayerRoleFilter = "all" | "starter" | "bench";

export interface PlayerSearchFilters {
  team?: string;
  ageRange?: NumberRange;
  heightRange?: NumberRange;
  division?: string;
  conference?: string;
  position?: string;
  role?: string;
  draftClass?: string;
  draftStatus?: string;
  allStar?: string;
  country?: string;
  experienceRange?: NumberRange;
  pointsRange?: NumberRange;
  minutesRange?: NumberRange;
  /** `current`, a season id, a decade (`2020s`), or `range`. */
  statsWindow?: string;
  statsFrom?: string;
  statsTo?: string;
}

const spanOf = (values: number[]): NumberRange => ({
  min: Math.min(...values),
  max: Math.max(...values),
});

export const AGE_SPAN = spanOf(NBA_ACTIVE_PLAYERS.map((player) => player.age));
export const HEIGHT_SPAN = spanOf(
  NBA_ACTIVE_PLAYERS.map((player) => player.heightInches),
);
export const EXPERIENCE_SPAN = spanOf(
  NBA_ACTIVE_PLAYERS.map((player) => player.experienceYears),
);
export const POINTS_SPAN: NumberRange = { min: 0, max: 50 };
export const MINUTES_SPAN: NumberRange = { min: 0, max: 48 };

export const ROLE_STARTER_FILTER = "starter";
export const ROLE_BENCH_FILTER = "bench";

export const EMPTY_PLAYER_FILTERS: PlayerSearchFilters = {
  team: ALL_PLAYER_FILTER,
  division: ALL_PLAYER_FILTER,
  conference: ALL_PLAYER_FILTER,
  position: ALL_PLAYER_FILTER,
  role: ALL_PLAYER_FILTER,
  draftClass: ALL_PLAYER_FILTER,
  draftStatus: ALL_PLAYER_FILTER,
  allStar: ALL_PLAYER_FILTER,
  country: ALL_PLAYER_FILTER,
  ageRange: { min: AGE_SPAN.min, max: AGE_SPAN.max },
  heightRange: { min: HEIGHT_SPAN.min, max: HEIGHT_SPAN.max },
  experienceRange: { min: EXPERIENCE_SPAN.min, max: EXPERIENCE_SPAN.max },
  pointsRange: { min: POINTS_SPAN.min, max: POINTS_SPAN.max },
  minutesRange: { min: MINUTES_SPAN.min, max: MINUTES_SPAN.max },
  statsWindow: "current",
};

export const isFullRange = (range: NumberRange | undefined, span: NumberRange) =>
  !range || (range.min <= span.min && range.max >= span.max);

export const clampRange = (
  range: NumberRange | undefined,
  span: NumberRange,
): NumberRange => {
  const min = Math.min(span.max, Math.max(span.min, range?.min ?? span.min));
  const max = Math.min(span.max, Math.max(span.min, range?.max ?? span.max));
  return min <= max ? { min, max } : { min: span.min, max: span.max };
};

export const formatHeightInches = (inches: number) => {
  const feet = Math.floor(inches / 12);
  const rest = inches % 12;
  return `${feet}'${rest}"`;
};

const SELECT_KEYS = [
  "team",
  "division",
  "conference",
  "position",
  "role",
  "draftClass",
  "draftStatus",
  "allStar",
  "country",
] as const;

export const isEmptyPlayerFilters = (filters: PlayerSearchFilters) =>
  SELECT_KEYS.every(
    (key) => (filters[key] ?? ALL_PLAYER_FILTER) === ALL_PLAYER_FILTER,
  ) &&
  isFullRange(filters.ageRange, AGE_SPAN) &&
  isFullRange(filters.heightRange, HEIGHT_SPAN) &&
  isFullRange(filters.experienceRange, EXPERIENCE_SPAN) &&
  isFullRange(filters.pointsRange, POINTS_SPAN) &&
  isFullRange(filters.minutesRange, MINUTES_SPAN) &&
  parseStatsWindowId(filters.statsWindow) === "current";

const isNumberRange = (value: unknown): value is NumberRange =>
  Boolean(
    value &&
      typeof value === "object" &&
      Number.isFinite((value as NumberRange).min) &&
      Number.isFinite((value as NumberRange).max),
  );

export const parsePlayerSearchFilters = (
  value: unknown,
): PlayerSearchFilters => {
  if (!value || typeof value !== "object") {
    return { ...EMPTY_PLAYER_FILTERS };
  }
  const raw = value as PlayerSearchFilters;
  const next: PlayerSearchFilters = { ...EMPTY_PLAYER_FILTERS };
  for (const key of SELECT_KEYS) {
    const item = raw[key];
    if (typeof item === "string" && item) {
      next[key] = item;
    }
  }
  if (isNumberRange(raw.ageRange)) {
    next.ageRange = clampRange(raw.ageRange, AGE_SPAN);
  }
  if (isNumberRange(raw.heightRange)) {
    next.heightRange = clampRange(raw.heightRange, HEIGHT_SPAN);
  }
  if (isNumberRange(raw.experienceRange)) {
    next.experienceRange = clampRange(raw.experienceRange, EXPERIENCE_SPAN);
  }
  if (isNumberRange(raw.pointsRange)) {
    next.pointsRange = clampRange(raw.pointsRange, POINTS_SPAN);
  }
  if (isNumberRange(raw.minutesRange)) {
    next.minutesRange = clampRange(raw.minutesRange, MINUTES_SPAN);
  }
  next.statsWindow = parseStatsWindowId(raw.statsWindow);
  if (typeof raw.statsFrom === "string" && raw.statsFrom) {
    next.statsFrom = raw.statsFrom;
  }
  if (typeof raw.statsTo === "string" && raw.statsTo) {
    next.statsTo = raw.statsTo;
  }
  return next;
};

const parseStatsWindowId = (value: unknown): string => {
  if (typeof value !== "string" || !value) {
    return "current";
  }
  if (
    value === "current" ||
    value === "range" ||
    value === "2020s" ||
    value === "2010s" ||
    value === "2000s" ||
    /^\d{4}-\d{2}$/.test(value)
  ) {
    return value;
  }
  return "current";
};

export const POSITION_FILTERS: ReadonlyArray<{ id: string; label: string }> = [
  { id: ALL_PLAYER_FILTER, label: "All positions" },
  { id: "PG", label: "PG" },
  { id: "SG", label: "SG" },
  { id: "SF", label: "SF" },
  { id: "PF", label: "PF" },
  { id: "C", label: "C" },
  { id: "G", label: "G" },
  { id: "F", label: "F" },
  { id: "Coach", label: "Coach" },
];

/** Depth-chart unit: starter PG–C (`depth === 1`) vs backups / extras. */
export const ROLE_FILTERS: ReadonlyArray<{ id: string; label: string }> = [
  { id: ALL_PLAYER_FILTER, label: "All roles" },
  { id: ROLE_STARTER_FILTER, label: "Starters" },
  { id: ROLE_BENCH_FILTER, label: "Bench" },
];

export const TEAM_FILTERS: ReadonlyArray<{ id: string; label: string }> = [
  { id: ALL_PLAYER_FILTER, label: "All teams" },
  ...NBA_TEAMS.map((team) => ({ id: team.id, label: team.name })),
  { id: "FA", label: "Free agents" },
];

export const DIVISION_FILTERS: ReadonlyArray<{ id: string; label: string }> = [
  { id: ALL_PLAYER_FILTER, label: "All divisions" },
  ...DIVISIONS.map((division) => ({ id: division, label: division })),
];

export const CONFERENCE_FILTERS: ReadonlyArray<{ id: string; label: string }> = [
  { id: ALL_PLAYER_FILTER, label: "All conferences" },
  ...CONFERENCES.map((conference) => ({ id: conference, label: conference })),
];

export const ALL_STAR_FILTERS: ReadonlyArray<{ id: string; label: string }> = [
  { id: ALL_PLAYER_FILTER, label: "All players" },
  { id: ALL_STAR_FILTER, label: "All-Star" },
  { id: NEVER_ALL_STAR_FILTER, label: "Never All-Star" },
];

export const DRAFT_STATUS_FILTERS: ReadonlyArray<{ id: string; label: string }> = [
  { id: ALL_PLAYER_FILTER, label: "All draft status" },
  { id: LOTTERY_FILTER, label: "Lottery" },
  { id: NON_LOTTERY_FILTER, label: "Non-lottery" },
  { id: UNDRAFTED_FILTER, label: "Undrafted" },
];

const draftYears = [
  ...new Set(
    NBA_ACTIVE_PLAYERS.map((player) => player.draftYear).filter(
      (year): year is number => typeof year === "number",
    ),
  ),
].sort((left, right) => right - left);

export const DRAFT_CLASS_FILTERS: ReadonlyArray<{ id: string; label: string }> = [
  { id: ALL_PLAYER_FILTER, label: "All classes" },
  ...draftYears.map((year) => ({ id: String(year), label: String(year) })),
  { id: UNDRAFTED_FILTER, label: "Undrafted" },
];

const countryCounts = new Map<string, number>();
for (const player of NBA_ACTIVE_PLAYERS) {
  if (!player.country) {
    continue;
  }
  countryCounts.set(player.country, (countryCounts.get(player.country) ?? 0) + 1);
}

const countryNames = [...countryCounts.keys()].sort((left, right) => {
  if (left === "United States") {
    return -1;
  }
  if (right === "United States") {
    return 1;
  }
  return left.localeCompare(right);
});

export const COUNTRY_FILTERS: ReadonlyArray<{ id: string; label: string }> = [
  { id: ALL_PLAYER_FILTER, label: "All countries" },
  { id: INTERNATIONAL_FILTER, label: "International" },
  ...countryNames.map((country) => ({
    id: country,
    label: `${country} (${countryCounts.get(country)})`,
  })),
];

const inRange = (value: number, min: number, max: number) =>
  value >= min && value <= max;

const isLotteryPick = (player: TierPlayer) =>
  player.draftRound === 1 &&
  player.draftPick != null &&
  player.draftPick >= 1 &&
  player.draftPick <= 14;

const matchesDraftClass = (player: TierPlayer, draftClass: string | undefined) => {
  if (!draftClass || draftClass === ALL_PLAYER_FILTER) {
    return true;
  }
  if (draftClass === UNDRAFTED_FILTER) {
    return player.draftYear == null;
  }
  return player.draftYear === Number(draftClass);
};

const matchesDraftStatus = (player: TierPlayer, draftStatus: string | undefined) => {
  if (!draftStatus || draftStatus === ALL_PLAYER_FILTER) {
    return true;
  }
  if (draftStatus === UNDRAFTED_FILTER) {
    return player.draftYear == null;
  }
  if (draftStatus === LOTTERY_FILTER) {
    return isLotteryPick(player);
  }
  if (draftStatus === NON_LOTTERY_FILTER) {
    return player.draftYear != null && !isLotteryPick(player);
  }
  return true;
};

const matchesAllStar = (player: TierPlayer, allStar: string | undefined) => {
  if (!allStar || allStar === ALL_PLAYER_FILTER) {
    return true;
  }
  if (allStar === ALL_STAR_FILTER) {
    return player.allStar;
  }
  if (allStar === NEVER_ALL_STAR_FILTER) {
    return !player.allStar;
  }
  return true;
};

export const isStarterDepth = (depth: number | null | undefined) => depth === 1;

export const isBenchDepth = (depth: number | null | undefined) =>
  depth != null && depth !== 1;

const matchesRole = (player: TierPlayer, role: string | undefined) => {
  if (!role || role === ALL_PLAYER_FILTER) {
    return true;
  }
  if (player.role === "coach") {
    return false;
  }
  if (role === ROLE_STARTER_FILTER) {
    return isStarterDepth(player.depth);
  }
  if (role === ROLE_BENCH_FILTER) {
    return isBenchDepth(player.depth);
  }
  return true;
};

const matchesCountry = (player: TierPlayer, country: string | undefined) => {
  if (!country || country === ALL_PLAYER_FILTER) {
    return true;
  }
  if (country === INTERNATIONAL_FILTER) {
    return Boolean(player.country) && player.country !== "United States";
  }
  return player.country === country;
};

/** Exact spot, or the whole group for the generic G / F options. */
const matchesPosition = (
  player: TierPlayer,
  position: string,
  role: string | undefined,
) => {
  // "Starting PG" is a lineup spot, so every team has exactly one.
  const held =
    role === ROLE_STARTER_FILTER
      ? (player.starterSlot ?? player.position)
      : player.position;
  if (held === position) {
    return true;
  }
  if (position === "G") {
    return held === "PG" || held === "SG";
  }
  if (position === "F") {
    return held === "SF" || held === "PF";
  }
  return false;
};

/** Best match per club; a club whose matches all lack the stat keeps its first. */
export const onePlayerPerTeam = (
  players: readonly TierPlayer[],
  valueFor: (player: TierPlayer) => number | null,
): TierPlayer[] => {
  const best = new Map<string, { player: TierPlayer; value: number }>();
  players.forEach((player) => {
    if (!NBA_TEAMS_BY_ID[player.team]) {
      return;
    }
    const value = valueFor(player) ?? Number.NEGATIVE_INFINITY;
    const previous = best.get(player.team);
    if (!previous || value > previous.value) {
      best.set(player.team, { player, value });
    }
  });
  return [...best.values()].map((row) => row.player);
};

const hasSelect = (value: string | undefined) =>
  Boolean(value) && value !== ALL_PLAYER_FILTER;

export const searchPlayers = (
  query: string,
  filters: PlayerSearchFilters = {},
  catalog: readonly TierPlayer[] | undefined = NBA_ACTIVE_PLAYERS,
): TierPlayer[] => {
  const needle = query.trim().toLowerCase();
  const team =
    filters.team && filters.team !== ALL_PLAYER_FILTER ? filters.team : null;
  const division =
    filters.division && filters.division !== ALL_PLAYER_FILTER
      ? filters.division
      : null;
  const conference =
    filters.conference && filters.conference !== ALL_PLAYER_FILTER
      ? filters.conference
      : null;
  const position =
    filters.position && filters.position !== ALL_PLAYER_FILTER
      ? filters.position
      : null;
  const age = clampRange(filters.ageRange, AGE_SPAN);
  const height = clampRange(filters.heightRange, HEIGHT_SPAN);
  const experience = clampRange(filters.experienceRange, EXPERIENCE_SPAN);
  const points = clampRange(filters.pointsRange, POINTS_SPAN);
  const minutes = clampRange(filters.minutesRange, MINUTES_SPAN);
  const ageOpen = isFullRange(age, AGE_SPAN);
  const heightOpen = isFullRange(height, HEIGHT_SPAN);
  const experienceOpen = isFullRange(experience, EXPERIENCE_SPAN);
  const pointsOpen = isFullRange(points, POINTS_SPAN);
  const minutesOpen = isFullRange(minutes, MINUTES_SPAN);
  const needsBio =
    !ageOpen ||
    !heightOpen ||
    !experienceOpen ||
    hasSelect(filters.draftClass) ||
    hasSelect(filters.draftStatus) ||
    hasSelect(filters.allStar) ||
    hasSelect(filters.country);

  return (catalog ?? NBA_ACTIVE_PLAYERS).filter((player) => {
    if (
      team &&
      player.team !== team &&
      !(player.coachTeams ?? []).includes(team)
    ) {
      return false;
    }
    // Free agents keep their last club's division in the catalog — not a match.
    if ((division || conference) && player.team === "FA") {
      return false;
    }
    if (needsBio && player.bioUnknown) {
      return false;
    }
    if (division && player.division !== division) {
      return false;
    }
    if (conference && player.conference !== conference) {
      return false;
    }
    if (position === "Coach") {
      if (player.role !== "coach" && player.position !== "HC") {
        return false;
      }
    } else if (position) {
      if (player.role === "coach" || player.position === "HC") {
        return false;
      }
      if (!matchesPosition(player, position, filters.role)) {
        return false;
      }
    }
    if (!matchesRole(player, filters.role)) {
      return false;
    }
    if (!ageOpen && !inRange(player.age, age.min, age.max)) {
      return false;
    }
    if (!heightOpen && !inRange(player.heightInches, height.min, height.max)) {
      return false;
    }
    if (
      !experienceOpen &&
      !inRange(player.experienceYears, experience.min, experience.max)
    ) {
      return false;
    }
    if (!pointsOpen && !inRange(player.ppg, points.min, points.max)) {
      return false;
    }
    if (!minutesOpen && !inRange(player.mpg ?? 0, minutes.min, minutes.max)) {
      return false;
    }
    if (!matchesDraftClass(player, filters.draftClass)) {
      return false;
    }
    if (!matchesDraftStatus(player, filters.draftStatus)) {
      return false;
    }
    if (!matchesAllStar(player, filters.allStar)) {
      return false;
    }
    if (!matchesCountry(player, filters.country)) {
      return false;
    }
    if (!needle) {
      return true;
    }
    const teamCode = needle.toUpperCase();
    if (teamCode === "FA" || NBA_TEAMS_BY_ID[teamCode]) {
      return player.team === teamCode;
    }
    return playerNicknameHaystack(player).includes(needle);
  });
};

const POSITION_DEPTH_RANK: Record<string, number> = {
  PG: 0,
  SG: 1,
  SF: 2,
  PF: 3,
  C: 4,
  G: 1,
  F: 2,
};

export const sortPlayers = (
  players: TierPlayer[],
  sort: PlayerPickerSort,
): TierPlayer[] => {
  const next = players.slice();
  if (sort === "points") {
    next.sort(
      (left, right) =>
        right.ppg - left.ppg || left.name.localeCompare(right.name),
    );
    return next;
  }
  if (sort === "depth") {
    next.sort((left, right) => {
      const depth = (left.depth ?? 99) - (right.depth ?? 99);
      if (depth) {
        return depth;
      }
      const position =
        (POSITION_DEPTH_RANK[left.position] ?? 9) -
        (POSITION_DEPTH_RANK[right.position] ?? 9);
      if (position) {
        return position;
      }
      return left.name.localeCompare(right.name) || left.id.localeCompare(right.id);
    });
    return next;
  }
  next.sort(
    (left, right) =>
      left.name.localeCompare(right.name) || left.id.localeCompare(right.id),
  );
  return next;
};

export const depthChartLabel = (player: Pick<TierPlayer, "position" | "depth">) => {
  const unit = player.depth;
  if (unit == null || unit >= 99) {
    return player.position;
  }
  const rank =
    unit === 1 ? "Starter" : unit === 2 ? "2nd" : unit === 3 ? "3rd" : `${unit}th`;
  return `${player.position} · ${rank}`;
};

export const formatPpg = (ppg: number, emptyLabel = "No PPG") =>
  ppg > 0 ? `${ppg.toFixed(1)} PPG` : emptyLabel;

/** A few stars for screenshots / seed boards. */
export const EXAMPLE_PLAYER_IDS = {
  lebron: "1966",
  jokic: "3112335",
  shai: "4278073",
  luka: "3945274",
  wemby: "5104157",
  ant: "4594268",
  curry: "3975",
  tatum: "4065648",
} as const;
