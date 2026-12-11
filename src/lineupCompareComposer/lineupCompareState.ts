import { isBlankPersonId } from "../instagramComposer/blankPerson";
import { splitComposerPersonName } from "../instagramComposer/composerNameStyle";
import type { ComposerStatsSample } from "../instagramComposer/composerStatsSample";
import { abbreviateOverflowName } from "../instagramComposer/nameFit";
import { measureTitleAdvance } from "../instagramComposer/titleLayout";
import jerseyData from "../../data/nba-jersey-numbers.json";
import {
  LC_NAME_SIZE,
  LC_PLATE_TEXT_INSET,
  LC_SLOT_COUNT,
  LC_SLOT_MAX,
  LC_SLOT_MIN,
  LC_SUB_FIT,
  LC_SUB_SIZE,
  LC_SUB_TRACK,
  LC_TITLE_SIZE,
  LC_TITLE_TRACK,
  LC_TITLE_WORD,
  clampLineupCompareSlotCount,
  lineupCompareTitleWidth,
  type LineupCompareSlotCount,
} from "./lineupCompareLayout";
import { getTeamColors } from "../lib/teamColors";
import {
  DEFAULT_CUSTOM_PAN,
  DEFAULT_HEADSHOT_PAN,
  isPhotoPan,
  type PhotoPan,
} from "../playerOfTheDayComposer/playerOfTheDayState";
import {
  listRosterPlayers,
  type EveryTeamRosterPlayer,
} from "../everyTeamComposer/historicalRosters";
import { DEFAULT_BRAND } from "../standingsComposer/rankingState";
import { getTeam, NBA_TEAMS, type NbaTeam } from "../standingsComposer/teams";
import type { TierPlayer } from "../tierListComposer/nbaActivePlayers";

export const LINEUP_COMPARE_STORAGE_KEY = "ddgm:lineup-compare-composer";
export const LINEUP_COMPARE_SAVES_KEY = "ddgm:lineup-compare-composer:saves";
export const DEFAULT_LINEUP_COMPARE_TITLE =
  "WHICH ALL-TIME STARTING\nFIVE WINS IN A BEST-OF-7?";
export const DEFAULT_LINEUP_COMPARE_ACCENT = "FIVE";
export const LC_SIDE_COUNT = 2;
export {
  LC_SLOT_COUNT,
  LC_SLOT_MAX,
  LC_SLOT_MIN,
  clampLineupCompareSlotCount,
};
export type { LineupCompareSlotCount };
export const LC_SLOT_OPTIONS = ["5", "6", "7"] as const;
export const LC_TITLE_MAX = 120;
export const LC_KICKER_MAX = 36;
export const LC_WORD_MAX = 18;
export const LC_NAME_MAX = 24;
export const LC_NUM_MAX = 3;
export const LC_ACCENT_MAX = 16;
export const LC_SUB_MAX = 72;

export interface LineupCompareSlot {
  playerId: string | null;
  firstName: string;
  lastName: string;
  number: string;
  subtitle: string;
  photoSrc: string | null;
  customPhoto: boolean;
  pan: PhotoPan;
}

export interface LineupCompareSide {
  teamId: string | null;
  kicker: string;
  wordmark: string;
  slots: LineupCompareSlot[];
}

export interface LineupCompareDraft {
  brand: string;
  title: string;
  accent: string;
  sides: [LineupCompareSide, LineupCompareSide];
  season: string;
  slotCount: LineupCompareSlotCount;
  showBa?: boolean;
}

const isNullable = (value: unknown) =>
  typeof value === "string" || value === null;

const POS_RANK: Record<string, number> = {
  PG: 0,
  G: 0.4,
  SG: 1,
  SF: 2,
  F: 2.4,
  PF: 3,
  C: 4,
  HC: 9,
};

export const teamCityName = (team: NbaTeam) =>
  team.name
    .replace(new RegExp(`\\s+${team.shortName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"), "")
    .trim();

export const jerseyWordmark = (team: NbaTeam) => {
  const city = teamCityName(team).toUpperCase().replace(/\s+/g, " ");
  return city.length <= 10 ? city : team.shortName.toUpperCase();
};

export const defaultSideKicker = (team: NbaTeam | null) =>
  team ? `${team.shortName.toUpperCase()} STARTING FIVE` : "";

export const emptyLineupCompareSlot = (): LineupCompareSlot => ({
  playerId: null,
  firstName: "",
  lastName: "",
  number: "",
  subtitle: "",
  photoSrc: null,
  customPhoto: false,
  pan: { ...DEFAULT_HEADSHOT_PAN },
});

export const emptyLineupCompareSide = (
  slotCount: number = LC_SLOT_COUNT,
): LineupCompareSide => ({
  teamId: null,
  kicker: "",
  wordmark: "",
  slots: Array.from(
    { length: clampLineupCompareSlotCount(slotCount) },
    emptyLineupCompareSlot,
  ),
});

export const lineupCompareSlotCount = (
  draft: Pick<LineupCompareDraft, "slotCount">,
) => clampLineupCompareSlotCount(draft.slotCount);

const resizeSideSlots = (
  side: LineupCompareSide,
  slotCount: LineupCompareSlotCount,
): LineupCompareSide => ({
  ...side,
  slots: Array.from({ length: slotCount }, (_, index) =>
    side.slots[index] ?? emptyLineupCompareSlot(),
  ),
});

export const setLineupCompareSlotCount = (
  draft: LineupCompareDraft,
  next: number,
): LineupCompareDraft => {
  const slotCount = clampLineupCompareSlotCount(next);
  return {
    ...draft,
    slotCount,
    sides: [
      resizeSideSlots(draft.sides[0]!, slotCount),
      resizeSideSlots(draft.sides[1]!, slotCount),
    ],
  };
};

export const defaultLineupCompareDraft = (
  season = "2026-27",
): LineupCompareDraft => ({
  brand: DEFAULT_BRAND,
  title: DEFAULT_LINEUP_COMPARE_TITLE,
  accent: DEFAULT_LINEUP_COMPARE_ACCENT,
  sides: [emptyLineupCompareSide(), emptyLineupCompareSide()],
  season,
  slotCount: LC_SLOT_COUNT,
  showBa: true,
});

const isSlot = (value: unknown): value is LineupCompareSlot =>
  Boolean(value && typeof value === "object");

const isSide = (value: unknown): value is LineupCompareSide =>
  Boolean(value && typeof value === "object");

export const isLineupCompareDraft = (
  value: unknown,
): value is LineupCompareDraft =>
  Boolean(
    value &&
      typeof value === "object" &&
      typeof (value as LineupCompareDraft).title === "string" &&
      Array.isArray((value as LineupCompareDraft).sides),
  );

const normalizeSlot = (value: unknown): LineupCompareSlot => {
  const row = isSlot(value) ? value : emptyLineupCompareSlot();
  return {
    ...emptyLineupCompareSlot(),
    ...row,
    customPhoto: row.customPhoto === true,
    pan: isPhotoPan(row.pan) ? row.pan : { ...DEFAULT_HEADSHOT_PAN },
    photoSrc: isNullable(row.photoSrc) ? row.photoSrc : null,
    playerId: isNullable(row.playerId) ? row.playerId : null,
    firstName: String(row.firstName ?? "").slice(0, LC_NAME_MAX),
    lastName: String(row.lastName ?? "").slice(0, LC_NAME_MAX),
    number: String(row.number ?? "").slice(0, LC_NUM_MAX),
    subtitle: String(row.subtitle ?? "").slice(0, LC_SUB_MAX),
  };
};

const normalizeSide = (
  value: unknown,
  slotCount: LineupCompareSlotCount,
): LineupCompareSide => {
  const side = isSide(value) ? value : emptyLineupCompareSide(slotCount);
  const slots = Array.from({ length: slotCount }, (_, index) =>
    normalizeSlot(Array.isArray(side.slots) ? side.slots[index] : null),
  );
  return {
    teamId: isNullable(side.teamId) ? side.teamId : null,
    kicker: String(side.kicker ?? "").slice(0, LC_KICKER_MAX),
    wordmark: String(side.wordmark ?? "").slice(0, LC_WORD_MAX),
    slots,
  };
};

export const normalizeLineupCompareDraft = (
  value: Partial<LineupCompareDraft>,
  fallback = defaultLineupCompareDraft(),
): LineupCompareDraft => {
  const rawSides = Array.isArray(value.sides) ? value.sides : fallback.sides;
  const slotCount = clampLineupCompareSlotCount(
    value.slotCount ?? fallback.slotCount,
  );
  return {
    ...fallback,
    ...value,
    brand: String(value.brand ?? fallback.brand).slice(0, 24),
    title: String(value.title ?? fallback.title).slice(0, LC_TITLE_MAX),
    accent: String(value.accent ?? fallback.accent).slice(0, LC_ACCENT_MAX),
    slotCount,
    sides: [
      normalizeSide(rawSides[0], slotCount),
      normalizeSide(rawSides[1], slotCount),
    ],
    showBa: value.showBa !== false,
  };
};

export const patchLineupCompareSlot = (
  draft: LineupCompareDraft,
  sideIndex: number,
  slotIndex: number,
  patch: Partial<LineupCompareSlot>,
): LineupCompareDraft => {
  if (sideIndex < 0 || sideIndex > 1) {
    return draft;
  }
  if (slotIndex < 0 || slotIndex >= lineupCompareSlotCount(draft)) {
    return draft;
  }
  const sides = draft.sides.map((side, index) => {
    if (index !== sideIndex) {
      return side;
    }
    const slots = side.slots.map((slot, col) =>
      col === slotIndex ? { ...slot, ...patch } : slot,
    );
    return { ...side, slots };
  }) as [LineupCompareSide, LineupCompareSide];
  return { ...draft, sides };
};

export const patchLineupCompareSide = (
  draft: LineupCompareDraft,
  sideIndex: number,
  patch: Partial<LineupCompareSide>,
): LineupCompareDraft => {
  if (sideIndex < 0 || sideIndex > 1) {
    return draft;
  }
  const sides = draft.sides.map((side, index) =>
    index === sideIndex ? { ...side, ...patch } : side,
  ) as [LineupCompareSide, LineupCompareSide];
  return { ...draft, sides };
};

export const setLineupCompareSideTeam = (
  draft: LineupCompareDraft,
  sideIndex: number,
  teamId: string | null,
): LineupCompareDraft => {
  const team = getTeam(teamId);
  return patchLineupCompareSide(draft, sideIndex, {
    teamId: team?.id ?? null,
    kicker: defaultSideKicker(team),
    wordmark: team ? jerseyWordmark(team) : "",
  });
};

export const hasCustomLineupComparePhoto = (slot: LineupCompareSlot) =>
  Boolean(slot.customPhoto && slot.photoSrc);

export const setLineupComparePhoto = (
  slot: LineupCompareSlot,
  dataUrl: string,
): LineupCompareSlot => ({
  ...slot,
  photoSrc: dataUrl,
  customPhoto: true,
  pan: { ...DEFAULT_CUSTOM_PAN },
});

const JERSEY_FILE = jerseyData as {
  byPlayerId: Record<string, { jerseyNumber: number; team: string; name?: string }>;
};

const jerseyByTeamName = new Map<string, number>();
const jerseyByName = new Map<string, number>();
for (const entry of Object.values(JERSEY_FILE.byPlayerId)) {
  const name = entry.name?.trim().toLowerCase();
  if (!name) {
    continue;
  }
  jerseyByName.set(name, entry.jerseyNumber);
  if (entry.team) {
    jerseyByTeamName.set(`${entry.team}|${name}`, entry.jerseyNumber);
  }
}

export const jerseyNumberForPlayer = (
  player: Pick<TierPlayer, "name" | "team">,
  teamId: string | null,
) => {
  const name = player.name.trim().toLowerCase();
  if (!name) {
    return "";
  }
  const club = teamId || player.team;
  const found =
    (club ? jerseyByTeamName.get(`${club}|${name}`) : undefined) ??
    jerseyByName.get(name);
  return found == null ? "" : String(found).slice(0, LC_NUM_MAX);
};

export const applyLineupComparePlayer = (
  draft: LineupCompareDraft,
  sideIndex: number,
  slotIndex: number,
  player: TierPlayer,
  keepPhoto: boolean,
): LineupCompareDraft => {
  const side = draft.sides[sideIndex];
  if (!side) {
    return draft;
  }
  let next = draft;
  const blank = isBlankPersonId(player.id);
  if (!side.teamId && !blank) {
    const teamId = getTeam(player.team)?.id ?? player.team ?? null;
    if (teamId) {
      next = setLineupCompareTeamIfEmpty(next, sideIndex, teamId);
    }
  }
  const slot = next.sides[sideIndex]!.slots[slotIndex]!;
  const keep = keepPhoto && hasCustomLineupComparePhoto(slot);
  const names = splitComposerPersonName(player.name);
  const teamId = next.sides[sideIndex]!.teamId;
  const number = blank ? "" : jerseyNumberForPlayer(player, teamId);
  next = patchLineupCompareSlot(next, sideIndex, slotIndex, {
    playerId: player.id,
    firstName: names.firstName.slice(0, LC_NAME_MAX),
    lastName: names.lastName.slice(0, LC_NAME_MAX),
    number,
    subtitle: keep ? slot.subtitle : "",
    photoSrc: keep ? slot.photoSrc : blank ? null : player.headshotUrl || null,
    customPhoto: Boolean(keep),
    pan: keep ? { ...slot.pan } : { ...DEFAULT_HEADSHOT_PAN },
  });
  return clearLineupComparePlayerUses(next, player.id, sideIndex, slotIndex);
};

const clearLineupComparePlayerUses = (
  draft: LineupCompareDraft,
  playerId: string,
  keepSide: number,
  keepSlot: number,
) => {
  if (!playerId || isBlankPersonId(playerId)) {
    return draft;
  }
  let next = draft;
  next.sides.forEach((side, sideIndex) => {
    side.slots.forEach((slot, col) => {
      if (sideIndex === keepSide && col === keepSlot) {
        return;
      }
      if (slot.playerId === playerId) {
        next = patchLineupCompareSlot(
          next,
          sideIndex,
          col,
          emptyLineupCompareSlot(),
        );
      }
    });
  });
  return next;
};

const setLineupCompareTeamIfEmpty = (
  draft: LineupCompareDraft,
  sideIndex: number,
  teamId: string,
) => {
  const side = draft.sides[sideIndex];
  if (!side || side.teamId) {
    return draft;
  }
  return setLineupCompareSideTeam(draft, sideIndex, teamId);
};

export const listTeamStarters = (
  teamId: string,
  season: string,
  sample: ComposerStatsSample = "regular",
): EveryTeamRosterPlayer[] => {
  const roster = listRosterPlayers(teamId, season, sample);
  return roster
    .filter((player) => player.depth === 1)
    .sort(
      (left, right) =>
        (POS_RANK[left.position] ?? 5) - (POS_RANK[right.position] ?? 5) ||
        left.name.localeCompare(right.name),
    )
    .slice(0, LC_SLOT_COUNT);
};

export const fillLineupCompareSide = (
  draft: LineupCompareDraft,
  sideIndex: number,
  starters: EveryTeamRosterPlayer[],
  keepPhotos = false,
): LineupCompareDraft => {
  const side = draft.sides[sideIndex];
  if (!side) {
    return draft;
  }
  const used = new Set(
    draft.sides.flatMap((row, index) =>
      index === sideIndex
        ? []
        : row.slots.map((slot) => slot.playerId).filter(Boolean),
    ),
  );
  const fills = starters.filter((player) => !used.has(player.id));
  const slotCount = lineupCompareSlotCount(draft);
  const starterCap = Math.min(LC_SLOT_COUNT, slotCount);
  const filledIds = new Set(fills.map((player) => player.id));
  const slots = Array.from({ length: slotCount }, (_, index) => {
    const current = side.slots[index] ?? emptyLineupCompareSlot();
    if (index >= starterCap) {
      if (current.playerId && filledIds.has(current.playerId)) {
        return emptyLineupCompareSlot();
      }
      return current;
    }
    const fill = fills[index];
    if (!fill) {
      return emptyLineupCompareSlot();
    }
    const keep = keepPhotos && hasCustomLineupComparePhoto(current);
    const names = splitComposerPersonName(fill.name);
    return {
      ...emptyLineupCompareSlot(),
      playerId: fill.id,
      firstName: names.firstName.slice(0, LC_NAME_MAX),
      lastName: names.lastName.slice(0, LC_NAME_MAX),
      number: jerseyNumberForPlayer(
        { name: fill.name, team: side.teamId ?? "" },
        side.teamId,
      ),
      subtitle:
        keep && current.playerId === fill.id ? current.subtitle : "",
      photoSrc: keep ? current.photoSrc : fill.headshotUrl || null,
      customPhoto: Boolean(keep),
      pan: keep ? { ...current.pan } : { ...DEFAULT_HEADSHOT_PAN },
    };
  });
  return patchLineupCompareSide(draft, sideIndex, { slots });
};

export const swapLineupCompareSlots = (
  draft: LineupCompareDraft,
  from: number,
  to: number,
): LineupCompareDraft => {
  const n = lineupCompareSlotCount(draft);
  const fromSide = Math.floor(from / n);
  const toSide = Math.floor(to / n);
  if (fromSide !== toSide || fromSide < 0 || fromSide > 1) {
    return draft;
  }
  const a = from % n;
  const b = to % n;
  const side = draft.sides[fromSide]!;
  const slots = side.slots.slice();
  const held = slots[a]!;
  slots[a] = slots[b]!;
  slots[b] = held;
  return patchLineupCompareSide(draft, fromSide, { slots });
};

export const lineupCompareSlotIndex = (
  sideIndex: number,
  col: number,
  slotCount: number = LC_SLOT_COUNT,
) => sideIndex * clampLineupCompareSlotCount(slotCount) + col;

export const lineupCompareTitleAdvance = (text: string) => {
  const upper = text.toUpperCase();
  const base = measureTitleAdvance(upper, LC_TITLE_TRACK);
  const spaces = (upper.match(/ /g) ?? []).length;
  return base + spaces * LC_TITLE_WORD;
};

export const lineupCompareTitleLines = (
  title: string,
  maxEm = lineupCompareTitleWidth() / LC_TITLE_SIZE,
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
        lineupCompareTitleAdvance(next) > maxEm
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

export const lineupCompareAccentParts = (line: string, accent: string) => {
  const token = lineupCompareAccentToken(accent);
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

export const lineupCompareAccentToken = (accent: string) =>
  accent.trim().toUpperCase();

export const lineupCompareDisplayedKicker = (side: LineupCompareSide) => {
  const team = getTeam(side.teamId);
  const auto = defaultSideKicker(team);
  const typed = side.kicker.trim();
  if (!typed) {
    return auto;
  }
  const looksAuto = NBA_TEAMS.some(
    (club) =>
      defaultSideKicker(club).toUpperCase() === typed.toUpperCase(),
  );
  return looksAuto ? auto : typed;
};

export const lineupCompareFittedLastName = (
  lastName: string,
  cardW: number,
) =>
  abbreviateOverflowName(
    lastName,
    Math.max(4, (cardW - 14) / (LC_NAME_SIZE * 1.2)),
    (value) => measureTitleAdvance(value, 0.04),
  );

export const measureSubtitleAdvance = (text: string) =>
  measureTitleAdvance(text, LC_SUB_TRACK) * LC_SUB_FIT;

const wrapSubtitle = (text: string, maxEm: number, maxLines: number) => {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;
    if (current && measureSubtitleAdvance(next) > maxEm) {
      if (lines.length >= maxLines - 1) {
        current = next;
        return;
      }
      lines.push(current);
      current = word;
      return;
    }
    current = next;
  });
  if (current) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
};

export const lineupCompareFitSubtitle = (subtitle: string, cardW: number) => {
  const text = subtitle.replace(/\r/g, "").trim();
  if (!text) {
    return { lines: [] as string[], size: LC_SUB_SIZE };
  }
  const maxEm = (size: number) =>
    Math.max(4, (cardW - LC_PLATE_TEXT_INSET) / size);
  for (const size of [LC_SUB_SIZE, 12, 11, 10]) {
    const lines = wrapSubtitle(text, maxEm(size), 2);
    const fits = lines.every(
      (line) => measureSubtitleAdvance(line) <= maxEm(size),
    );
    if (fits && lines.length <= 2) {
      return { lines, size };
    }
  }
  return {
    lines: wrapSubtitle(text, maxEm(10), 2),
    size: 10,
  };
};

export const lineupCompareSubtitleLines = (subtitle: string, cardW: number) =>
  lineupCompareFitSubtitle(subtitle, cardW).lines;

const parseHex = (hex: string) => {
  const raw = hex.replace("#", "");
  const n = Number.parseInt(raw.length === 3 ? raw.replace(/(.)/g, "$1$1") : raw, 16);
  if (!Number.isFinite(n)) {
    return { r: 128, g: 128, b: 128 };
  }
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
};

const srgbToLin = (channel: number) => {
  const s = channel / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

const relativeLuminance = (hex: string) => {
  const { r, g, b } = parseHex(hex);
  return 0.2126 * srgbToLin(r) + 0.7152 * srgbToLin(g) + 0.0722 * srgbToLin(b);
};

export const lineupCompareContrastRatio = (a: string, b: string) => {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
};

const DARK_INK = "#111111";
const LIGHT_INK = "#ffffff";
const DARK_SUBS = ["#3a3a3a", "#2c2c2c", "#1a1a1a", "#111111"] as const;
const LIGHT_SUBS = ["#d6d6d6", "#e8e8e8", "#f4f4f4", "#ffffff"] as const;
const CONTRAST_FLOOR = 4.5;

const pickNeutral = (fill: string, candidates: readonly string[]) => {
  const passing = candidates.find(
    (color) => lineupCompareContrastRatio(fill, color) >= CONTRAST_FLOOR,
  );
  if (passing) {
    return passing;
  }
  return candidates.reduce((best, color) =>
    lineupCompareContrastRatio(fill, color) >
    lineupCompareContrastRatio(fill, best)
      ? color
      : best,
  );
};

export const lineupComparePlateColors = (teamId: string | null) => {
  const fill = teamId
    ? getTeamColors(teamId).secondary || "#c4ced4"
    : "#2a2a2a";
  const darkBetter =
    lineupCompareContrastRatio(fill, DARK_INK) >=
    lineupCompareContrastRatio(fill, LIGHT_INK);
  return {
    fill,
    ink: darkBetter ? DARK_INK : LIGHT_INK,
    sub: pickNeutral(fill, darkBetter ? DARK_SUBS : LIGHT_SUBS),
  };
};

export const lineupCompareSubtitleColor = (teamId: string | null) =>
  lineupComparePlateColors(teamId).sub;

export const lineupCompareCaption = (draft: LineupCompareDraft) => {
  const names = draft.sides.flatMap((side) =>
    side.slots
      .map((slot) => `${slot.firstName} ${slot.lastName}`.replace(/\s+/g, " ").trim())
      .filter(Boolean),
  );
  return [draft.title.replace(/\n/g, " ").trim(), ...names];
};

export const LINEUP_COMPARE_TEAM_OPTIONS = [
  { value: "", label: "None" },
  ...NBA_TEAMS.map((team) => ({ value: team.id, label: team.name })),
];
