import { isBlankPersonId } from "../instagramComposer/blankPerson";
import { splitComposerPersonName } from "../instagramComposer/composerNameStyle";
import { wrapNameToWidth } from "../instagramComposer/nameFit";
import { measureTitleAdvance } from "../instagramComposer/titleLayout";
import {
  getRosterPlayer,
  rosterStatValue,
  roundStat,
  type EveryTeamRosterPlayer,
} from "../everyTeamComposer/historicalRosters";
import { nbaTodayIso } from "../playerOfTheDayComposer/lastGame";
import {
  coerceCoachStampPan,
  DEFAULT_CUSTOM_PAN,
  isPhotoPan,
  type PhotoPan,
} from "../playerOfTheDayComposer/playerOfTheDayState";
import type { StandingRecord } from "../standingsComposer/rankingState";
import { getTeam, NBA_TEAMS } from "../standingsComposer/teams";
import type { TierPlayer } from "../tierListComposer/nbaActivePlayers";
import { MR_LAST_SIZE, MR_TITLE_SIZE, mvpRaceLayout } from "./mvpRaceLayout";

/** Bottom-aligned contain so ESPN transparent busts read as cut-ins. */
export const DEFAULT_MVP_RACE_PAN: PhotoPan = {
  x: 0.5,
  y: 1,
  zoom: 1,
  rotate: 0,
};

export const MVP_RACE_STORAGE_KEY = "ddgm:mvp-race-composer";
export const MVP_RACE_SAVES_KEY = "ddgm:mvp-race-composer:saves";
export const DEFAULT_MVP_RACE_TITLE = "RACE TO THE MVP";
export const DEFAULT_MVP_RACE_ACCENT = "MVP";
export const MR_ROW_MIN = 1;
export const MR_ROW_DEFAULT = 3;
export const MR_ROW_MAX = 10;
export const MR_TITLE_MAX = 80;
export const MR_KICKER_MAX = 48;
export const MR_DATE_MAX = 48;
export const MR_ACCENT_MAX = 16;
export const MR_NAME_MAX = 32;
export const MR_STAT_MAX = 12;

export interface MvpRaceRow {
  playerId: string | null;
  teamId: string | null;
  firstName: string;
  lastName: string;
  ppg: string;
  apg: string;
  rpg: string;
  record: string;
  photoSrc: string | null;
  customPhoto: boolean;
  pan: PhotoPan;
}

export type MvpRaceRecords = Record<string, StandingRecord>;

export interface MvpRaceDraft {
  kicker: string;
  title: string;
  accent: string;
  date: string;
  rows: MvpRaceRow[];
  season: string;
  showBa?: boolean;
}

const isNullable = (value: unknown) =>
  typeof value === "string" || value === null;

const MONTHS = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
];

export const parseMvpRaceRowCount = (
  value: unknown,
  fallback = MR_ROW_DEFAULT,
) => {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) {
    return fallback;
  }
  return Math.max(MR_ROW_MIN, Math.min(MR_ROW_MAX, Math.round(n)));
};

export const formatMvpRaceDate = (iso = nbaTodayIso()) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) {
    return iso.trim().toUpperCase();
  }
  const month = MONTHS[Number(match[2]) - 1];
  const day = String(Number(match[3]));
  return `${month} ${day}, ${match[1]}`;
};

export const emptyMvpRaceRow = (): MvpRaceRow => ({
  playerId: null,
  teamId: null,
  firstName: "",
  lastName: "",
  ppg: "",
  apg: "",
  rpg: "",
  record: "",
  photoSrc: null,
  customPhoto: false,
  pan: { ...DEFAULT_MVP_RACE_PAN },
});

export const emptyMvpRaceRows = (count = MR_ROW_DEFAULT) =>
  Array.from(
    { length: Math.max(0, Math.round(Number(count) || 0)) },
    emptyMvpRaceRow,
  );

export const mvpRaceRowOccupied = (row: MvpRaceRow) =>
  Boolean(
    row.playerId ||
      row.firstName.trim() ||
      row.lastName.trim() ||
      row.photoSrc,
  );

export const isMvpRaceDraft = (value: unknown): value is MvpRaceDraft =>
  Boolean(
    value &&
      typeof value === "object" &&
      typeof (value as MvpRaceDraft).title === "string" &&
      Array.isArray((value as MvpRaceDraft).rows),
  );

export const defaultMvpRaceDraft = (season = "2026-27"): MvpRaceDraft => ({
  kicker: "",
  title: DEFAULT_MVP_RACE_TITLE,
  accent: DEFAULT_MVP_RACE_ACCENT,
  date: formatMvpRaceDate(),
  rows: emptyMvpRaceRows(MR_ROW_DEFAULT),
  season,
  showBa: true,
});

const isRow = (value: unknown): value is MvpRaceRow =>
  Boolean(value && typeof value === "object");

export const resizeMvpRaceRows = (rows: MvpRaceRow[], count: number) => {
  const n = parseMvpRaceRowCount(count);
  if (rows.length === n) {
    return rows;
  }
  if (rows.length > n) {
    return rows.slice(0, n);
  }
  return [...rows, ...emptyMvpRaceRows(n - rows.length)];
};

export const normalizeMvpRaceDraft = (
  value: Partial<MvpRaceDraft>,
  fallback = defaultMvpRaceDraft(),
): MvpRaceDraft => {
  const rawRows = Array.isArray(value.rows) ? value.rows : fallback.rows;
  const count = parseMvpRaceRowCount(rawRows.length, fallback.rows.length);
  const rows = resizeMvpRaceRows(
    rawRows.filter(isRow).map((row) => ({
      ...emptyMvpRaceRow(),
      ...row,
      customPhoto: row.customPhoto === true,
      pan: isPhotoPan(row.pan) ? row.pan : { ...DEFAULT_MVP_RACE_PAN },
      photoSrc: isNullable(row.photoSrc) ? row.photoSrc : null,
      playerId: isNullable(row.playerId) ? row.playerId : null,
      teamId: isNullable(row.teamId) ? row.teamId : null,
      firstName: String(row.firstName ?? "").slice(0, MR_NAME_MAX),
      lastName: String(row.lastName ?? "").slice(0, MR_NAME_MAX),
      ppg: String(row.ppg ?? "").slice(0, MR_STAT_MAX),
      apg: String(row.apg ?? "").slice(0, MR_STAT_MAX),
      rpg: String(row.rpg ?? "").slice(0, MR_STAT_MAX),
      record: String(row.record ?? "").slice(0, MR_STAT_MAX),
    })),
    count,
  );
  return {
    ...fallback,
    ...value,
    kicker: String(value.kicker ?? fallback.kicker).slice(0, MR_KICKER_MAX),
    title: String(value.title ?? fallback.title).slice(0, MR_TITLE_MAX),
    accent: String(value.accent ?? fallback.accent).slice(0, MR_ACCENT_MAX),
    date: String(value.date ?? fallback.date).slice(0, MR_DATE_MAX),
    rows,
    showBa: value.showBa !== false,
  };
};

export const patchMvpRaceRow = (
  rows: MvpRaceRow[],
  index: number,
  patch: Partial<MvpRaceRow>,
) => {
  if (index < 0 || index >= rows.length) {
    return rows;
  }
  const next = rows.slice();
  next[index] = { ...next[index]!, ...patch };
  return next;
};

export const hasCustomMvpRacePhoto = (row: MvpRaceRow) =>
  Boolean(row.customPhoto && row.photoSrc);

export const setMvpRacePhoto = (row: MvpRaceRow, dataUrl: string): MvpRaceRow => ({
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

export const mvpRaceRowFills = (teamId: string | null) => {
  const team = getTeam(teamId);
  if (!team) {
    return { from: "#1a1a1f", to: "#121216" };
  }
  return {
    from: team.cellFrom,
    to: mixHex(team.cellFrom, "#0A0A0D", 0.28),
  };
};

export const formatMvpRaceStat = (value: number | null | undefined) => {
  if (value == null || !Number.isFinite(value)) {
    return "";
  }
  return Number.isInteger(value) ? String(value) : roundStat(value).toFixed(1);
};

export const formatMvpRaceRecord = (
  record: StandingRecord | null | undefined,
) => {
  if (!record || !Number.isFinite(record.wins) || !Number.isFinite(record.losses)) {
    return "";
  }
  return `${record.wins}-${record.losses}`;
};

export const mvpRaceStatsFromRoster = (
  player: EveryTeamRosterPlayer | null,
  record: StandingRecord | null | undefined,
) => ({
  ppg: formatMvpRaceStat(rosterStatValue(player, "points")),
  apg: formatMvpRaceStat(rosterStatValue(player, "assists")),
  rpg: formatMvpRaceStat(rosterStatValue(player, "rebounds")),
  record: formatMvpRaceRecord(record),
});

export interface MvpRacePillPart {
  value: string;
  label: string;
  bullet: boolean;
}

export const mvpRacePillParts = (row: MvpRaceRow): MvpRacePillPart[] => {
  const parts: MvpRacePillPart[] = [];
  if (row.ppg.trim()) {
    parts.push({ value: row.ppg.trim(), label: "PPG", bullet: false });
  }
  if (row.apg.trim()) {
    parts.push({ value: row.apg.trim(), label: "APG", bullet: false });
  }
  if (row.rpg.trim()) {
    parts.push({ value: row.rpg.trim(), label: "RPG", bullet: false });
  }
  if (row.record.trim()) {
    parts.push({ value: row.record.trim(), label: "RECORD", bullet: true });
  }
  return parts;
};

export const mvpRaceLastLines = (lastName: string, maxEm: number) =>
  wrapNameToWidth(
    lastName,
    maxEm,
    (value) => measureTitleAdvance(value, -0.03),
    2,
  );

export const mvpRaceLastMaxEm = (copyW: number, rowH: number) => {
  const size = Math.min(52, rowH * MR_LAST_SIZE);
  return size > 0 ? (copyW * 0.9) / size : 0;
};

export const setMvpRaceRowTeam = (
  draft: MvpRaceDraft,
  index: number,
  teamId: string | null,
  records?: MvpRaceRecords | null,
): MvpRaceDraft => {
  const team = getTeam(teamId);
  const nextId = team?.id ?? null;
  return {
    ...draft,
    rows: patchMvpRaceRow(draft.rows, index, {
      teamId: nextId,
      record: nextId ? formatMvpRaceRecord(records?.[nextId]) : "",
    }),
  };
};

export const applyMvpRacePlayer = (
  row: MvpRaceRow,
  player: TierPlayer,
  keepPhoto: boolean,
  season: string,
  records?: MvpRaceRecords | null,
): MvpRaceRow => {
  const blank = isBlankPersonId(player.id);
  const keep = keepPhoto && hasCustomMvpRacePhoto(row);
  const names = splitComposerPersonName(player.name);
  const teamId = blank
    ? row.teamId
    : (getTeam(player.team)?.id ?? player.team ?? null);
  const roster =
    !blank && teamId ? getRosterPlayer(teamId, season, player.id, "regular") : null;
  const stats = mvpRaceStatsFromRoster(
    roster,
    teamId ? records?.[teamId] ?? null : null,
  );
  return {
    ...row,
    playerId: player.id,
    teamId,
    firstName: names.firstName.slice(0, MR_NAME_MAX),
    lastName: names.lastName.slice(0, MR_NAME_MAX),
    ppg: stats.ppg,
    apg: stats.apg,
    rpg: stats.rpg,
    record: stats.record,
    photoSrc: keep ? row.photoSrc : blank ? null : player.headshotUrl || null,
    customPhoto: Boolean(keep),
    pan: keep
      ? { ...row.pan }
      : coerceCoachStampPan(player.headshotUrl, DEFAULT_MVP_RACE_PAN),
  };
};

export const applyMvpRacePlayerToDraft = (
  draft: MvpRaceDraft,
  index: number,
  player: TierPlayer,
  keepPhoto: boolean,
  records?: MvpRaceRecords | null,
): MvpRaceDraft => {
  const rows = patchMvpRaceRow(
    draft.rows,
    index,
    applyMvpRacePlayer(
      draft.rows[index] ?? emptyMvpRaceRow(),
      player,
      keepPhoto,
      draft.season,
      records,
    ),
  );
  if (!player.id || isBlankPersonId(player.id)) {
    return { ...draft, rows };
  }
  return {
    ...draft,
    rows: rows.map((row, rowIndex) =>
      rowIndex === index || row.playerId !== player.id
        ? row
        : emptyMvpRaceRow(),
    ),
  };
};

export const fillMvpRaceBlankRecords = (
  draft: MvpRaceDraft,
  records: MvpRaceRecords,
): MvpRaceDraft => ({
  ...draft,
  rows: draft.rows.map((row) => {
    if (!row.teamId || row.record.trim()) {
      return row;
    }
    const next = formatMvpRaceRecord(records[row.teamId]);
    return next ? { ...row, record: next } : row;
  }),
});

export const mvpRaceAccentToken = (accent: string) =>
  accent.trim().toUpperCase();

export const mvpRaceAccentParts = (line: string, accent: string) => {
  const token = mvpRaceAccentToken(accent);
  if (!token || !line) {
    return [{ text: line, accent: false }];
  }
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return line
    .split(new RegExp(`(${escaped})`, "gi"))
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      accent: part.toUpperCase() === token,
    }));
};

export const mvpRaceTitleWidth = () => mvpRaceLayout(1).title.w;

export const mvpRaceTitleAdvance = (text: string) => {
  const upper = text.toUpperCase();
  const base = measureTitleAdvance(upper, -0.04);
  const spaces = (upper.match(/ /g) ?? []).length;
  return base + spaces * 0.16;
};

export const mvpRaceTitleLines = (
  title: string,
  maxEm = mvpRaceTitleWidth() / MR_TITLE_SIZE,
) => {
  const paragraphs = title.replace(/\r/g, "").split("\n");
  const lines: string[] = [];
  paragraphs.forEach((paragraph) => {
    const tokens = paragraph.split(/(\s+)/);
    let current = "";
    tokens.forEach((token) => {
      const next = `${current}${token}`;
      if (
        current.trim() &&
        token.trim() &&
        mvpRaceTitleAdvance(next) > maxEm
      ) {
        lines.push(current.replace(/\s+$/g, ""));
        current = token.replace(/^\s+/g, "");
        return;
      }
      current = next;
    });
    if (current.length > 0) {
      lines.push(current.replace(/\s+$/g, ""));
    }
  });
  return lines.length > 0 ? lines : [""];
};

export const mvpRaceCaption = (draft: MvpRaceDraft) => {
  const names = draft.rows
    .filter(mvpRaceRowOccupied)
    .map((row, index) => {
      const name = `${row.firstName} ${row.lastName}`.replace(/\s+/g, " ").trim();
      return `${index + 1}. ${name}`;
    });
  return [draft.title.replace(/\n/g, " ").trim() || DEFAULT_MVP_RACE_TITLE, ...names];
};

export const MVP_RACE_TEAM_OPTIONS = [
  { value: "", label: "None" },
  ...NBA_TEAMS.map((team) => ({ value: team.id, label: team.name })),
];
