import { getTeamColors } from "../lib/teamColors";
import {
  DEFAULT_CUSTOM_PAN,
  DEFAULT_HEADSHOT_PAN,
  isPhotoPan,
  type PhotoPan,
} from "../playerOfTheDayComposer/playerOfTheDayState";
import { splitComposerPersonName } from "../instagramComposer/composerNameStyle";
import { getTeam, NBA_TEAMS } from "../standingsComposer/teams";
import type { TierPlayer } from "../tierListComposer/nbaActivePlayers";
import type { ComposerStatsSample } from "../instagramComposer/composerStatsSample";
import {
  everyTeamLeaderMinGp,
  everyTeamQualifiesForLeader,
  everyTeamScheduleGames,
  getRosterPlayer,
  listRosterPlayers,
  rosterStatValue,
  roundStat,
  type EveryTeamRosterPlayer,
} from "../everyTeamComposer/historicalRosters";
import { isBlankPersonId } from "../instagramComposer/blankPerson";

export const SIXTH_MAN_ODDS_STORAGE_KEY = "ddgm:6moy-odds-composer";
export const SIXTH_MAN_ODDS_SAVES_KEY = "ddgm:6moy-odds-composer:saves";
export const DEFAULT_SIXTH_MAN_TITLE = "6MOY ODDS";
export const DEFAULT_SIXTH_MAN_SUBTITLE = "According to Kalshi";
export const SMO_ROW_MIN = 3;
export const SMO_ROW_DEFAULT = 5;
export const SMO_ROW_MAX = 10;
export const SMO_TITLE_MAX = 48;
export const SMO_SUB_MAX = 48;
export const SMO_KICKER_MAX = 32;
export const SMO_ODDS_MAX = 8;
export const SMO_LINE_MAX = 80;
export const SMO_NAME_MAX = 32;

export interface SixthManOddsRow {
  playerId: string | null;
  teamId: string | null;
  firstName: string;
  lastName: string;
  statLine: string;
  odds: string;
  photoSrc: string | null;
  customPhoto: boolean;
  pan: PhotoPan;
}

export interface SixthManOddsDraft {
  kicker: string;
  title: string;
  subtitle: string;
  rows: SixthManOddsRow[];
  season: string;
  showBa?: boolean;
}

const isNullable = (value: unknown) =>
  typeof value === "string" || value === null;

export const parseSixthManRowCount = (
  value: unknown,
  fallback = SMO_ROW_DEFAULT,
) => {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) {
    return fallback;
  }
  return Math.max(SMO_ROW_MIN, Math.min(SMO_ROW_MAX, Math.round(n)));
};

export const emptySixthManRow = (): SixthManOddsRow => ({
  playerId: null,
  teamId: null,
  firstName: "",
  lastName: "",
  statLine: "",
  odds: "",
  photoSrc: null,
  customPhoto: false,
  pan: { ...DEFAULT_HEADSHOT_PAN },
});

export const emptySixthManRows = (count = SMO_ROW_DEFAULT) =>
  Array.from(
    { length: Math.max(0, Math.round(Number(count) || 0)) },
    emptySixthManRow,
  );

export const sixthManRowOccupied = (row: SixthManOddsRow) =>
  Boolean(
    row.playerId ||
      row.firstName.trim() ||
      row.lastName.trim() ||
      row.photoSrc ||
      row.odds.trim() ||
      row.statLine.trim(),
  );

export const isSixthManOddsDraft = (
  value: unknown,
): value is SixthManOddsDraft =>
  Boolean(
    value &&
      typeof value === "object" &&
      typeof (value as SixthManOddsDraft).title === "string" &&
      Array.isArray((value as SixthManOddsDraft).rows),
  );

export const defaultSixthManOddsDraft = (
  season = "2026-27",
): SixthManOddsDraft => ({
  kicker: "",
  title: DEFAULT_SIXTH_MAN_TITLE,
  subtitle: DEFAULT_SIXTH_MAN_SUBTITLE,
  rows: emptySixthManRows(SMO_ROW_DEFAULT),
  season,
  showBa: true,
});

const isRow = (value: unknown): value is SixthManOddsRow =>
  Boolean(value && typeof value === "object");

export const normalizeSixthManOddsDraft = (
  value: Partial<SixthManOddsDraft>,
  fallback = defaultSixthManOddsDraft(),
): SixthManOddsDraft => {
  const rawRows = Array.isArray(value.rows) ? value.rows : fallback.rows;
  const count = parseSixthManRowCount(rawRows.length, fallback.rows.length);
  const rows = resizeSixthManRows(
    rawRows.filter(isRow).map((row) => ({
      ...emptySixthManRow(),
      ...row,
      customPhoto: row.customPhoto === true,
      pan: isPhotoPan(row.pan) ? row.pan : { ...DEFAULT_HEADSHOT_PAN },
      photoSrc: isNullable(row.photoSrc) ? row.photoSrc : null,
      playerId: isNullable(row.playerId) ? row.playerId : null,
      teamId: isNullable(row.teamId) ? row.teamId : null,
      odds: String(row.odds ?? "").slice(0, SMO_ODDS_MAX),
      statLine: String(row.statLine ?? "").slice(0, SMO_LINE_MAX),
    })),
    count,
  );
  return {
    ...fallback,
    ...value,
    kicker: (value.kicker ?? fallback.kicker).slice(0, SMO_KICKER_MAX),
    title: (value.title ?? fallback.title).slice(0, SMO_TITLE_MAX),
    subtitle: (value.subtitle ?? fallback.subtitle).slice(0, SMO_SUB_MAX),
    rows,
    showBa: value.showBa !== false,
  };
};

export const resizeSixthManRows = (
  rows: SixthManOddsRow[],
  count: number,
) => {
  const n = parseSixthManRowCount(count);
  if (rows.length === n) {
    return rows;
  }
  if (rows.length > n) {
    return rows.slice(0, n);
  }
  return [...rows, ...emptySixthManRows(n - rows.length)];
};

export const patchSixthManRow = (
  rows: SixthManOddsRow[],
  index: number,
  patch: Partial<SixthManOddsRow>,
) => {
  if (index < 0 || index >= rows.length) {
    return rows;
  }
  const next = rows.slice();
  next[index] = { ...next[index]!, ...patch };
  return next;
};

export const hasCustomSixthManPhoto = (row: SixthManOddsRow) =>
  Boolean(row.customPhoto && row.photoSrc);

export const setSixthManPhoto = (
  row: SixthManOddsRow,
  dataUrl: string,
): SixthManOddsRow => ({
  ...row,
  photoSrc: dataUrl,
  customPhoto: true,
  pan: { ...DEFAULT_CUSTOM_PAN },
});

const mixHex = (hex: string, other: string, amount: number) => {
  const parse = (value: string) => {
    const raw = value.replace("#", "");
    return {
      r: Number.parseInt(raw.slice(0, 2), 16) || 0,
      g: Number.parseInt(raw.slice(2, 4), 16) || 0,
      b: Number.parseInt(raw.slice(4, 6), 16) || 0,
    };
  };
  const a = parse(hex);
  const b = parse(other);
  const t = Math.min(1, Math.max(0, amount));
  const ch = (left: number, right: number) =>
    Math.round(left + (right - left) * t)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(a.r, b.r)}${ch(a.g, b.g)}${ch(a.b, b.b)}`;
};

export const sixthManRowFills = (teamId: string | null) => {
  if (!teamId) {
    return { from: "#2c2c2c", mid: "#222222", to: "#161616" };
  }
  const primary = getTeamColors(teamId).primary;
  const fill = primary.toLowerCase() === "#000000" ? "#2f2f2f" : primary;
  return {
    from: fill,
    mid: mixHex(fill, "#080808", 0.28),
    to: mixHex(fill, "#050505", 0.52),
  };
};

export const formatSixthManStat = (value: number | null) => {
  if (value == null || !Number.isFinite(value)) {
    return null;
  }
  return Number.isInteger(value) ? String(value) : roundStat(value).toFixed(1);
};

export const formatSixthManLine = (player: EveryTeamRosterPlayer | null) => {
  if (!player) {
    return "";
  }
  const parts = [
    ["PPG", rosterStatValue(player, "points")],
    ["APG", rosterStatValue(player, "assists")],
    ["RPG", rosterStatValue(player, "rebounds")],
    ["SPG", rosterStatValue(player, "steals")],
    ["BPG", rosterStatValue(player, "blocks")],
  ]
    .map(([label, value]) => {
      const text = formatSixthManStat(value as number | null);
      return text ? `${text} ${label}` : null;
    })
    .filter((part): part is string => Boolean(part));
  return parts.join(", ").slice(0, SMO_LINE_MAX);
};

/** ESPN depth 1 = starter PG–C. 6MOY Fill uses bench units only. */
export const isSixthManDepth = (depth: number | null | undefined) =>
  depth != null && depth >= 2 && depth < 99;

export const sixthManProduction = (player: EveryTeamRosterPlayer) => {
  const pts = rosterStatValue(player, "points") ?? 0;
  const ast = rosterStatValue(player, "assists") ?? 0;
  const reb = rosterStatValue(player, "rebounds") ?? 0;
  const min = rosterStatValue(player, "minutes") ?? 0;
  return pts * 4 + ast + reb + min * 0.12;
};

export interface SixthManFill {
  playerId: string;
  teamId: string;
  name: string;
  headshotUrl: string | null;
  statLine: string;
  score: number;
}

export const listSixthManLeaders = (
  season: string,
  sample: ComposerStatsSample = "regular",
  count = SMO_ROW_DEFAULT,
): SixthManFill[] => {
  const take = parseSixthManRowCount(count);
  const pool: SixthManFill[] = [];
  for (const team of NBA_TEAMS) {
    const roster = listRosterPlayers(team.id, season, sample);
    const teamGames = everyTeamScheduleGames(roster);
    for (const player of roster) {
      if (!isSixthManDepth(player.depth)) {
        continue;
      }
      if (!everyTeamQualifiesForLeader(player, teamGames, "points")) {
        continue;
      }
      const pts = rosterStatValue(player, "points");
      if (pts == null) {
        continue;
      }
      pool.push({
        playerId: player.id,
        teamId: team.id,
        name: player.name,
        headshotUrl: player.headshotUrl || null,
        statLine: formatSixthManLine(player),
        score: sixthManProduction(player),
      });
    }
  }
  return pool
    .sort(
      (left, right) =>
        right.score - left.score || left.name.localeCompare(right.name),
    )
    .slice(0, take);
};

export const applySixthManPlayer = (
  row: SixthManOddsRow,
  player: TierPlayer,
  keepPhoto: boolean,
  season: string,
  sample: ComposerStatsSample = "regular",
): SixthManOddsRow => {
  if (isBlankPersonId(player.id)) {
    const keep = keepPhoto && hasCustomSixthManPhoto(row);
    const names = splitComposerPersonName(player.name);
    return {
      ...row,
      playerId: player.id,
      teamId: row.teamId,
      firstName: names.firstName.slice(0, SMO_NAME_MAX),
      lastName: names.lastName.slice(0, SMO_NAME_MAX),
      photoSrc: keep ? row.photoSrc : null,
      customPhoto: Boolean(keep),
      pan: keep ? { ...row.pan } : { ...DEFAULT_HEADSHOT_PAN },
    };
  }
  const keep = keepPhoto && hasCustomSixthManPhoto(row);
  const teamId = getTeam(player.team)?.id ?? player.team ?? null;
  const roster = teamId
    ? getRosterPlayer(teamId, season, player.id, sample)
    : null;
  const names = splitComposerPersonName(player.name);
  return {
    ...row,
    playerId: player.id,
    teamId,
    firstName: names.firstName.slice(0, SMO_NAME_MAX),
    lastName: names.lastName.slice(0, SMO_NAME_MAX),
    statLine: formatSixthManLine(roster),
    photoSrc: keep ? row.photoSrc : player.headshotUrl || null,
    customPhoto: Boolean(keep),
    pan: keep ? { ...row.pan } : { ...DEFAULT_HEADSHOT_PAN },
  };
};

export const applySixthManFill = (
  draft: SixthManOddsDraft,
  fills: SixthManFill[],
  keepPhotos: boolean,
): SixthManOddsDraft => {
  const count = parseSixthManRowCount(draft.rows.length);
  const rows = Array.from({ length: count }, (_, index) => {
    const current = draft.rows[index] ?? emptySixthManRow();
    const fill = fills[index];
    if (!fill) {
      return emptySixthManRow();
    }
    const names = splitComposerPersonName(fill.name);
    const keep = keepPhotos && hasCustomSixthManPhoto(current);
    return {
      ...emptySixthManRow(),
      playerId: fill.playerId,
      teamId: fill.teamId,
      firstName: names.firstName.slice(0, SMO_NAME_MAX),
      lastName: names.lastName.slice(0, SMO_NAME_MAX),
      statLine: fill.statLine,
      odds: "",
      photoSrc: keep ? current.photoSrc : fill.headshotUrl,
      customPhoto: Boolean(keep),
      pan: keep ? { ...current.pan } : { ...DEFAULT_HEADSHOT_PAN },
    };
  });
  return { ...draft, rows };
};

export const sixthManVisibleRows = (
  draft: SixthManOddsDraft,
  _exporting = false,
) => draft.rows;

export const sixthManCaption = (draft: SixthManOddsDraft) => {
  const names = draft.rows
    .filter(sixthManRowOccupied)
    .map((row, index) => {
      const name = `${row.firstName} ${row.lastName}`.replace(/\s+/g, " ").trim();
      const odds = row.odds.trim();
      return odds ? `${index + 1}. ${name} ${odds}` : `${index + 1}. ${name}`;
    });
  return [draft.title || DEFAULT_SIXTH_MAN_TITLE, ...names];
};

export { everyTeamLeaderMinGp };
