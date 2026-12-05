import { getTeamColors } from "../lib/teamColors";
import {
  DEFAULT_CUSTOM_PAN,
  isPhotoPan,
  type PhotoPan,
} from "../playerOfTheDayComposer/playerOfTheDayState";
import { abbreviateOverflowName } from "../instagramComposer/nameFit";
import { measureTitleAdvance } from "../instagramComposer/titleLayout";
import { getTeam } from "../standingsComposer/teams";
import type { TierPlayer } from "../tierListComposer/nbaActivePlayers";
import type { EveryTeamStatMetric } from "../everyTeamComposer/historicalRosters";
import {
  emptyLeaderRows,
  fillToLeaderRows,
  LEADER_TITLE_MAX,
  leaderCaptionLines,
  leaderRowOccupied,
  parseLeaderRowCount,
  resizeLeaderRows,
  type LeaderFill,
  type LeaderRow,
  type LeaderWindowKind,
} from "../leaderboardComposer/leaderboardFill";

export const SPLIT_BOARD_STORAGE_KEY = "ddgm:split-board-composer";
export const SPLIT_BOARD_SAVES_KEY = "ddgm:split-board-composer:saves";
export const DEFAULT_SPLIT_BOARD_KICKER = "MOST EFFICIENT";
export const DEFAULT_SPLIT_BOARD_TITLE = "RIM FINISHERS";
export const DEFAULT_SPLIT_BOARD_SUBTITLE =
  "SHOTS LESS THAN 5 FEET (MIN. 100 FGA)";
export const SPLIT_BOARD_ROW_DEFAULT = 10;
export const SB_KICKER_MAX = 40;
export const SB_SUB_MAX = 80;
export const SB_HERO_PAN: PhotoPan = { x: 0.52, y: 0.3, zoom: 1.38, rotate: 0 };

export interface SplitBoardDraft {
  kicker: string;
  title: string;
  subtitle: string;
  rows: LeaderRow[];
  metric: EveryTeamStatMetric;
  windowKind: LeaderWindowKind;
  from: string;
  to: string;
  season: string;
  mirror: boolean;
  highlightIndex: number;
  playerId: string | null;
  teamId: string | null;
  photoSrc: string | null;
  customPhoto: boolean;
  pan: PhotoPan;
  showBa?: boolean;
}

const isNullable = (value: unknown) =>
  typeof value === "string" || value === null;

const clampHighlight = (value: unknown, count: number) => {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || count < 1) {
    return 0;
  }
  return Math.max(0, Math.min(count - 1, Math.round(n)));
};

const hexLuminance = (hex: string) => {
  const raw = hex.replace("#", "");
  if (raw.length !== 6) {
    return 0;
  }
  const channel = (slice: string) => {
    const value = Number.parseInt(slice, 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * channel(raw.slice(0, 2)) +
    0.7152 * channel(raw.slice(2, 4)) +
    0.0722 * channel(raw.slice(4, 6))
  );
};

export const splitBoardBarFill = (teamId: string | null) => {
  if (!teamId) {
    return "#4d4d4d";
  }
  const { primary, secondary } = getTeamColors(teamId);
  if (hexLuminance(primary) < 0.05) {
    return hexLuminance(secondary) > 0.12 ? secondary : "#2c2c2c";
  }
  return primary;
};

export const splitBoardInk = (fill: string) =>
  hexLuminance(fill) > 0.45 ? "#111111" : "#ffffff";

export const isSplitBoardDraft = (value: unknown): value is SplitBoardDraft =>
  Boolean(
    value &&
      typeof value === "object" &&
      typeof (value as SplitBoardDraft).title === "string" &&
      Array.isArray((value as SplitBoardDraft).rows),
  );

export const defaultSplitBoardDraft = (
  season = "2026-27",
): SplitBoardDraft => ({
  kicker: DEFAULT_SPLIT_BOARD_KICKER,
  title: DEFAULT_SPLIT_BOARD_TITLE,
  subtitle: DEFAULT_SPLIT_BOARD_SUBTITLE,
  rows: emptyLeaderRows(SPLIT_BOARD_ROW_DEFAULT),
  metric: "fgPct",
  windowKind: "season",
  from: "",
  to: "",
  season,
  mirror: false,
  highlightIndex: 0,
  playerId: null,
  teamId: null,
  photoSrc: null,
  customPhoto: false,
  pan: { ...DEFAULT_CUSTOM_PAN },
  showBa: true,
});

export const normalizeSplitBoardDraft = (
  value: Partial<SplitBoardDraft>,
  fallback = defaultSplitBoardDraft(),
): SplitBoardDraft => {
  const rows = resizeLeaderRows(
    value.rows ?? fallback.rows,
    parseLeaderRowCount(
      value.rows?.length ?? fallback.rows.length,
      SPLIT_BOARD_ROW_DEFAULT,
    ),
  );
  return {
    ...fallback,
    ...value,
    kicker: (value.kicker ?? fallback.kicker).slice(0, SB_KICKER_MAX),
    title: (value.title ?? fallback.title).slice(0, LEADER_TITLE_MAX),
    subtitle: (value.subtitle ?? fallback.subtitle).slice(0, SB_SUB_MAX),
    rows,
    mirror: value.mirror === true,
    highlightIndex: clampHighlight(value.highlightIndex, rows.length),
    customPhoto: value.customPhoto === true,
    pan: isPhotoPan(value.pan) ? value.pan : fallback.pan,
    photoSrc: isNullable(value.photoSrc) ? value.photoSrc : fallback.photoSrc,
    playerId: isNullable(value.playerId) ? value.playerId : fallback.playerId,
    teamId: isNullable(value.teamId) ? value.teamId : fallback.teamId,
    showBa: value.showBa !== false,
  };
};

export const hasCustomSplitBoardPhoto = (draft: SplitBoardDraft) =>
  Boolean(draft.customPhoto && draft.photoSrc);

export const setSplitBoardPhoto = (
  draft: SplitBoardDraft,
  dataUrl: string,
): SplitBoardDraft => ({
  ...draft,
  photoSrc: dataUrl,
  customPhoto: true,
  pan: { ...DEFAULT_CUSTOM_PAN },
});

export const applySplitBoardHero = (
  draft: SplitBoardDraft,
  player: TierPlayer,
  keepPhoto: boolean,
): SplitBoardDraft => {
  const keep = keepPhoto && hasCustomSplitBoardPhoto(draft);
  return {
    ...draft,
    playerId: player.id,
    teamId: getTeam(player.team)?.id ?? player.team ?? null,
    photoSrc: keep ? draft.photoSrc : player.headshotUrl || null,
    customPhoto: Boolean(keep),
    pan: keep ? { ...draft.pan } : { ...SB_HERO_PAN },
  };
};

export const splitBoardVisibleEntries = (
  draft: SplitBoardDraft,
  square = false,
) => {
  const rows = square ? draft.rows.slice(0, 5) : draft.rows;
  return rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => leaderRowOccupied(row));
};

export const splitBoardExportRows = (
  draft: SplitBoardDraft,
  _exporting: boolean,
  square: boolean,
) => splitBoardVisibleEntries(draft, square).map((entry) => entry.row);

export const splitBoardOccupied = (draft: SplitBoardDraft) =>
  Boolean(draft.photoSrc) || draft.rows.some(leaderRowOccupied);

export const splitBoardCaption = (draft: SplitBoardDraft) =>
  leaderCaptionLines(draft.title || DEFAULT_SPLIT_BOARD_TITLE, draft.rows);

export const splitBoardTitleLines = (title: string) => {
  const text = (title || DEFAULT_SPLIT_BOARD_TITLE).trim();
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= 2) {
    return [text.toUpperCase() || DEFAULT_SPLIT_BOARD_TITLE];
  }
  const mid = Math.ceil(words.length / 2);
  return [
    words.slice(0, mid).join(" ").toUpperCase(),
    words.slice(mid).join(" ").toUpperCase(),
  ];
};

export const fitSplitBoardLast = (lastName: string, maxAdvance = 9) =>
  abbreviateOverflowName(lastName, maxAdvance, (value) =>
    measureTitleAdvance(value, -0.04),
  );

export const applySplitBoardFill = (
  draft: SplitBoardDraft,
  fills: LeaderFill[],
  keepPhoto: boolean,
  hero?: TierPlayer | null,
): SplitBoardDraft => {
  const rows = fillToLeaderRows(
    draft.rows,
    fills,
    draft.metric,
    draft.windowKind,
  );
  let next: SplitBoardDraft = {
    ...draft,
    rows,
    highlightIndex: 0,
  };
  if (hero) {
    next = applySplitBoardHero(next, hero, keepPhoto);
  }
  return next;
};
