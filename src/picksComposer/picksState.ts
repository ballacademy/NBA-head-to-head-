import { composerBaClearance } from "../instagramComposer/composerBaMark";
import { splitBalancedTitle } from "../instagramComposer/titleLayout";
import { normalizeInjuryKicker } from "../injuryComposer/injuryState";
import {
  ESPN_ABBREV_TO_TEAM,
  ESPN_TEAM_IDS,
  isoDateOnly,
  nbaTodayIso,
  shiftIsoDate,
  toEspnDateParam,
} from "../playerOfTheDayComposer/lastGame";
import {
  DEFAULT_BRAND,
  GRAPHIC_HEIGHT,
} from "../standingsComposer/rankingState";
import { getTeam } from "../standingsComposer/teams";

export { DEFAULT_BRAND };

/** `site.web.api` sends CORS; `site.api` does not from the composer origin. */
export const PICKS_SCOREBOARD_URL = (iso: string) =>
  `https://site.web.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=${toEspnDateParam(iso)}&limit=100`;

/** Scoreboard drops `odds` after finals; DraftKings close still lives on this event odds doc. */
export const PICKS_EVENT_ODDS_URL = (eventId: string) =>
  `https://sports.core.api.espn.com/v2/sports/basketball/leagues/nba/events/${encodeURIComponent(eventId)}/competitions/${encodeURIComponent(eventId)}/odds/100`;

/** Same CORS host as the scoreboard — pickcenter keeps the close after finals. */
export const PICKS_EVENT_SUMMARY_URL = (eventId: string) =>
  `https://site.web.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event=${encodeURIComponent(eventId)}`;

/** ESPN depth chart with injury flags. Browser CORS is missing; Pages proxy fills that. */
export const PICKS_TEAM_DEPTHCHART_URL = (espnTeamId: number | string) =>
  `https://site.web.api.espn.com/apis/site/v2/sports/basketball/nba/teams/${encodeURIComponent(String(espnTeamId))}/depthcharts`;

export const PICKS_DEPTHCHARTS_PROXY_URL = (espnTeamIds: Array<number | string>) =>
  `/api/espn-nba-depthcharts?teams=${espnTeamIds.map(String).join(",")}`;

export const PICKS_FOOTER_H = 28;
export const PICKS_PARLAY_H = 32;
export const PICKS_LIST_BOTTOM = 16;
export const PICKS_GROUP_H = 18;
export const PICKS_PLATE_X = composerBaClearance();
export const PICKS_HEADER_PAD = 8;
export const PICKS_BRAND_H = 32;
export const PICKS_PLATE_Y = PICKS_HEADER_PAD + PICKS_BRAND_H;
export const PICKS_TITLE_SIZE = 38;
export const PICKS_TITLE_LINE = 0.92;
export const PICKS_TITLE_PAD = 12;
export const PICKS_NOTCH_H = 36;
export const PICKS_NOTCH_OVERLAP = 2;
/** Air under the GAMES notch before the first row. Record lives in the bottom lockup. */
export const PICKS_AFTER_NOTCH = 12;
export const PICKS_ATS_SIZE = 54;
export const PICKS_ATS_KICKER_SIZE = 13;
export const PICKS_RECORD_PLATE_H = 92;
export const PICKS_RECORD_GAP = 28;
export const PICKS_RECORD_PAD = 20;
export const PICKS_RECORD_PLATE_W = 528;
export const PICKS_DAILY_H = 22;
export const PICKS_DAILY_GAP = 8;
export const PICKS_DAILY_SIZE = 16;

/** Tight plate: frame + padding + type (+ italic stroke), not a vacant block. */
export const picksTitlePlateH = (lineCount = 1) => {
  const lines = Math.max(1, Math.min(2, lineCount));
  return (
    8 +
    PICKS_TITLE_PAD * 2 +
    Math.ceil(PICKS_TITLE_SIZE * PICKS_TITLE_LINE * lines) +
    6
  );
};

export const picksListTop = (lineCount = 1) =>
  PICKS_PLATE_Y +
  picksTitlePlateH(lineCount) +
  PICKS_NOTCH_H -
  PICKS_NOTCH_OVERLAP +
  PICKS_AFTER_NOTCH;

export const PICKS_PLATE_H = picksTitlePlateH(1);
export const PICKS_LIST_TOP = picksListTop(1);
export const DEFAULT_PICKS_PLATE_OPACITY = 28;
export const PICKS_TITLE_SUFFIX = "NBA SPREAD PREDICTIONS";
export const DEFAULT_PICKS_TITLE = PICKS_TITLE_SUFFIX;
export const PICKS_TITLE_TRACK = 0.02;
export const PICKS_CHECK_FILL = "#1B8F5A";
export const PICKS_LOCK_FILL = "#E8B923";
export const PICKS_UNITS = ["0.5u", "1u", "2u", "3u"] as const;
export const NATIONAL_TV = new Set([
  "ESPN",
  "ESPN2",
  "TNT",
  "ABC",
  "NBA TV",
  "NBATV",
  "NBA",
  "PEACOCK",
  "AMAZON",
  "PRIME",
  "MAX",
  "NBC",
]);

export type PicksSide = "away" | "home";
export type PicksResultMode = "ats" | "su";
export type PicksAtsResult = "W" | "L" | "P";

export interface PicksGame {
  id: string;
  eventId: string;
  awayId: string;
  homeId: string;
  /** Away-team spread. `0` is PK; `null` means no line (never invented). */
  line: number | null;
  pick: PicksSide | null;
  lineEdited?: boolean;
  teamsEdited?: boolean;
  custom?: boolean;
  tip?: string;
  awayRecord?: string;
  homeRecord?: string;
  awayLast10?: string;
  homeLast10?: string;
  total?: number | null;
  awayMl?: string;
  homeMl?: string;
  awayJuice?: string;
  homeJuice?: string;
  tv?: string;
  units?: string;
  locked?: boolean;
  /** ESPN tip-off epoch ms. Missing/custom rows sort last. */
  startMs?: number;
  awayScore?: number | null;
  homeScore?: number | null;
  final?: boolean;
  notes?: string;
  confidence?: number;
  gradeManual?: PicksAtsResult | null;
}

export interface PicksDraft {
  brand: string;
  title: string;
  date: string;
  dateLine: string;
  games: PicksGame[];
  showBa?: boolean;
  showTotal?: boolean;
  showMoneyline?: boolean;
  showUnits?: boolean;
  showJuice?: boolean;
  showConfidence?: boolean;
  resultMode?: PicksResultMode;
  /** 0–100. Default is solid metal, not a glass wash. */
  plateOpacity?: number;
}

/** ESPN projected starter (injury-aware depth, named players only). */
export interface PicksStarter {
  name: string;
  athleteId: string;
  position?: string;
  status?: string;
}

export interface PicksNightLineupGame {
  eventId: string;
  awayId: string;
  homeId: string;
  awayStarters: PicksStarter[];
  homeStarters: PicksStarter[];
}

export interface PicksLedgerEntry {
  eventId: string;
  date: string;
  awayId: string;
  homeId: string;
  line: number | null;
  pick: PicksSide;
  awayScore?: number | null;
  homeScore?: number | null;
  final?: boolean;
  result?: PicksAtsResult | null;
  units?: string;
  startMs?: number;
  gradeManual?: PicksAtsResult | null;
}

export interface PicksLedger {
  slates: Record<string, PicksLedgerEntry[]>;
  /**
   * Offset from graded W/L/P so HUD typing is the current total.
   * Later auto-grades add on top: display = tally + adjust.
   */
  adjust?: PicksAtsTally;
}

export interface PicksAtsTally {
  wins: number;
  losses: number;
  pushes: number;
}

export const PICKS_LEDGER_KEY = "ddgm:picks-composer:ledger";

const rec = (value: unknown) =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : null;

const textOf = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

let picksRowSeq = 0;

export const newPicksRowId = () => {
  picksRowSeq += 1;
  return `picks-${Date.now().toString(36)}-${picksRowSeq.toString(36)}`;
};

export const resolvePicksTeam = (abbrev: string) => {
  const token = abbrev.trim().toUpperCase();
  if (!token) {
    return "";
  }
  if (getTeam(token)) {
    return token;
  }
  return ESPN_ABBREV_TO_TEAM[token] ?? "";
};

export const picksDefaultTitle = (iso: string) => {
  const token = isoDateOnly(iso);
  if (!token) {
    return DEFAULT_PICKS_TITLE;
  }
  const parts = token.split("-");
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!Number.isFinite(month) || !Number.isFinite(day) || month < 1 || day < 1) {
    return DEFAULT_PICKS_TITLE;
  }
  return `${month}/${day} ${PICKS_TITLE_SUFFIX}`;
};

export const isAutoPicksTitle = (title: string) => {
  const current = title.trim().toUpperCase();
  if (
    !current ||
    current === "PICKS" ||
    current === PICKS_TITLE_SUFFIX
  ) {
    return true;
  }
  return /^\d{1,2}\/\d{1,2}\s+NBA SPREAD PREDICTIONS$/.test(current);
};

export const splitPicksTitle = (title: string, iso = "") =>
  splitBalancedTitle(
    title,
    iso ? picksDefaultTitle(iso) : DEFAULT_PICKS_TITLE,
    PICKS_TITLE_TRACK,
  );

export const picksDateLine = (iso: string) => {
  const token = isoDateOnly(iso);
  if (!token) {
    return "";
  }
  const date = new Date(`${token}T12:00:00-04:00`);
  if (Number.isNaN(date.getTime())) {
    return token;
  }
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    month: "short",
    day: "numeric",
  })
    .format(date)
    .toUpperCase();
};

export const isAutoPicksDateLine = (line: string, iso: string) => {
  const current = line.trim().toUpperCase();
  return !current || current === picksDateLine(iso);
};

const finiteNumber = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.trim());
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

/** Format a signed spread. Empty when there is no line — never invent. */
export const formatPicksLine = (line: number | null | undefined) => {
  if (line == null || !Number.isFinite(line)) {
    return "";
  }
  if (line === 0) {
    return "PK";
  }
  const abs = Math.abs(line);
  const body = Number.isInteger(abs) ? String(abs) : String(abs);
  return `${line > 0 ? "+" : "-"}${body}`;
};

/** Home line is the inverse of the stored away line. PK and missing stay as-is. */
export const picksLineForSide = (
  line: number | null | undefined,
  side: PicksSide | null | undefined,
): number | null => {
  if (line == null || !Number.isFinite(line)) {
    return null;
  }
  if (side === "home" && line !== 0) {
    return -line;
  }
  return line;
};

/** Checked side’s line in the middle; unchecked rows keep the left/away number. */
export const formatPicksGameLine = (game: {
  line: number | null;
  pick: PicksSide | null;
}) => formatPicksLine(picksLineForSide(game.line, game.pick));

export const awayLineFromDisplayed = (
  displayed: number | null,
  side: PicksSide | null | undefined,
): number | null => {
  if (displayed == null) {
    return null;
  }
  if (side === "home" && displayed !== 0) {
    return -displayed;
  }
  return displayed;
};

export const formatPicksSideTicket = (
  game: PicksGame,
  side: PicksSide,
) => {
  const id = side === "away" ? game.awayId : game.homeId;
  const line = formatPicksLine(picksLineForSide(game.line, side));
  if (!id && !line) {
    return "";
  }
  if (!line) {
    return id;
  }
  if (!id) {
    return line;
  }
  return `${id} ${line}`;
};

export const clampPicksPlateOpacity = (value: unknown) => {
  const parsed =
    typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(parsed)) {
    return DEFAULT_PICKS_PLATE_OPACITY;
  }
  return Math.round(Math.min(100, Math.max(0, parsed)));
};

export const picksDatePill = (games: number) =>
  games ? `${games} GAME${games === 1 ? "" : "S"}` : "";

/**
 * Keep a stored away line when ESPN drops odds after tip-off.
 * Live Refresh still takes a real incoming line unless the row is locked or typed.
 * `0` is PK and counts as a real line — never treat it as missing.
 */
export const resolvePicksLine = (
  stored: number | null | undefined,
  incoming: number | null | undefined,
  keepStored = false,
): number | null => {
  const haveStored = stored != null && Number.isFinite(stored);
  const haveIncoming = incoming != null && Number.isFinite(incoming);
  if (keepStored) {
    return haveStored ? stored : haveIncoming ? incoming : null;
  }
  if (haveIncoming) {
    return incoming;
  }
  return haveStored ? stored : null;
};

const keepPicksStoredLine = (game: Pick<PicksGame, "lineEdited" | "locked">) =>
  game.lineEdited === true || game.locked === true;

/** ATS vs the locked away line. Null when the game is not a gradeable final. */
export const gradePicksAts = (
  pick: PicksSide | null | undefined,
  line: number | null | undefined,
  awayScore: number | null | undefined,
  homeScore: number | null | undefined,
  final = false,
): PicksAtsResult | null => {
  if (!final || (pick !== "away" && pick !== "home")) {
    return null;
  }
  if (line == null || !Number.isFinite(line)) {
    return null;
  }
  if (
    awayScore == null ||
    homeScore == null ||
    !Number.isFinite(awayScore) ||
    !Number.isFinite(homeScore)
  ) {
    return null;
  }
  const cover = awayScore + line - homeScore;
  if (cover === 0) {
    return "P";
  }
  if (pick === "away") {
    return cover > 0 ? "W" : "L";
  }
  return cover < 0 ? "W" : "L";
};

export const gradePicksStraightUp = (
  pick: PicksSide | null | undefined,
  awayScore: number | null | undefined,
  homeScore: number | null | undefined,
  final = false,
): PicksAtsResult | null => {
  if (!final || (pick !== "away" && pick !== "home")) {
    return null;
  }
  if (
    awayScore == null ||
    homeScore == null ||
    !Number.isFinite(awayScore) ||
    !Number.isFinite(homeScore)
  ) {
    return null;
  }
  if (awayScore === homeScore) {
    return "P";
  }
  if (pick === "away") {
    return awayScore > homeScore ? "W" : "L";
  }
  return homeScore > awayScore ? "W" : "L";
};

export const isPicksGrade = (value: unknown): value is PicksAtsResult =>
  value === "W" || value === "L" || value === "P";

export const effectivePicksResult = (
  row: {
    pick?: PicksSide | null;
    line?: number | null;
    awayScore?: number | null;
    homeScore?: number | null;
    final?: boolean;
    gradeManual?: PicksAtsResult | null;
  },
  mode: PicksResultMode = "ats",
): PicksAtsResult | null => {
  if (isPicksGrade(row.gradeManual)) {
    return row.gradeManual;
  }
  if (mode === "su") {
    return gradePicksStraightUp(
      row.pick,
      row.awayScore,
      row.homeScore,
      row.final === true,
    );
  }
  return gradePicksAts(
    row.pick,
    row.line,
    row.awayScore,
    row.homeScore,
    row.final === true,
  );
};

export const cyclePicksGrade = (
  current?: PicksAtsResult | null,
  auto?: PicksAtsResult | null,
): PicksAtsResult | null => {
  const order: PicksAtsResult[] = ["W", "L", "P"];
  const shown = current ?? auto ?? null;
  const idx = shown ? order.indexOf(shown) : -1;
  const next = order[(idx + 1) % 3];
  if (auto && next === auto) {
    return null;
  }
  return next;
};

export const cyclePicksConfidence = (current?: number) => {
  const next = current === 1 ? 2 : current === 2 ? 3 : 1;
  return next;
};

export const parsePicksUnits = (value?: string) => {
  const match = String(value ?? "1u").trim().toLowerCase().match(/^(\d+(?:\.\d+)?)u$/);
  const amount = match ? Number(match[1]) : 1;
  return Number.isFinite(amount) && amount > 0 ? amount : 1;
};

export const formatPicksUnitsPl = (amount: number) => {
  if (!Number.isFinite(amount) || amount === 0) {
    return "";
  }
  const rounded = Math.round(amount * 10) / 10;
  const body = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${rounded > 0 ? "+" : ""}${body}u`;
};

export const picksUnitsDelta = (
  result: PicksAtsResult | null | undefined,
  units?: string,
) => {
  if (result === "W") {
    return parsePicksUnits(units);
  }
  if (result === "L") {
    return -parsePicksUnits(units);
  }
  return 0;
};

export const visiblePicksGames = (games: PicksGame[], exporting = false) =>
  exporting ? games.filter((game) => Boolean(game.pick)) : games;

export const picksParlayLabel = (game: PicksGame) => {
  if (!game.pick) {
    return "";
  }
  return formatPicksSideTicket(game, game.pick);
};

/** Caption rows match the PNG: locks/picks only, not the whole slate. */
export const picksCaptionLines = (games: PicksGame[]) =>
  visiblePicksGames(games, true).map((game) => {
    const away = formatPicksSideTicket(game, "away") || game.awayId || "TBD";
    const home = formatPicksSideTicket(game, "home") || game.homeId || "TBD";
    const pick =
      game.pick === "away"
        ? game.awayId
        : game.pick === "home"
          ? game.homeId
          : "";
    return `${away} | ${home}${pick ? ` · ${pick}` : ""}${
      game.locked ? " LOCK" : ""
    }`;
  });

export const formatPicksAtsRecord = (tally: PicksAtsTally) => {
  if (!tally.wins && !tally.losses && !tally.pushes) {
    return "0-0-0";
  }
  if (!tally.pushes) {
    return `${tally.wins}-${tally.losses}`;
  }
  return `${tally.wins}-${tally.losses}-${tally.pushes}`;
};

export const emptyPicksAdjust = (): PicksAtsTally => ({
  wins: 0,
  losses: 0,
  pushes: 0,
});

export const emptyPicksLedger = (): PicksLedger => ({
  slates: {},
  adjust: emptyPicksAdjust(),
});

export const ledgerAdjust = (ledger: PicksLedger): PicksAtsTally => ({
  ...emptyPicksAdjust(),
  ...ledger.adjust,
});

const truncInt = (value: unknown) => {
  const n = finiteNumber(value);
  return n == null ? 0 : Math.trunc(n);
};

export const parsePicksRecordCount = (value: unknown) =>
  Math.max(0, truncInt(value));

export const picksDisplayTally = (
  ledger: PicksLedger,
  mode: PicksResultMode = "ats",
): PicksAtsTally => {
  const graded = summarizePicksLedger(ledger, mode);
  const adjust = ledgerAdjust(ledger);
  return {
    wins: Math.max(0, graded.wins + adjust.wins),
    losses: Math.max(0, graded.losses + adjust.losses),
    pushes: Math.max(0, graded.pushes + adjust.pushes),
  };
};

/** Compact `12-8` / `12-8-1` for the graphic. `0-0-0` while the slate is ungraded. */
export const formatPicksGraphicRecord = (
  ledger: PicksLedger,
  mode: PicksResultMode = "ats",
) => formatPicksAtsRecord(picksDisplayTally(ledger, mode));

/** Small kicker so the lockup reads as a record, not a score. */
export const picksRecordKicker = (mode: PicksResultMode = "ats") =>
  mode === "su" ? "SU" : "ATS";

export const setPicksRecordField = (
  ledger: PicksLedger,
  field: keyof PicksAtsTally,
  value: unknown,
  mode: PicksResultMode = "ats",
): PicksLedger => {
  const graded = summarizePicksLedger(ledger, mode);
  const next = parsePicksRecordCount(value);
  return {
    ...ledger,
    adjust: {
      ...ledgerAdjust(ledger),
      [field]: next - graded[field],
    },
  };
};

const tallyResults = (results: PicksAtsResult[]): PicksAtsTally => {
  const tally: PicksAtsTally = { wins: 0, losses: 0, pushes: 0 };
  results.forEach((result) => {
    if (result === "W") {
      tally.wins += 1;
    } else if (result === "L") {
      tally.losses += 1;
    } else {
      tally.pushes += 1;
    }
  });
  return tally;
};

export const gradedPicksChronology = (
  ledger: PicksLedger,
  mode: PicksResultMode = "ats",
) => {
  const rows: Array<PicksLedgerEntry & { result: PicksAtsResult }> = [];
  Object.values(ledger.slates).forEach((list) => {
    list.forEach((row) => {
      const result = effectivePicksResult(row, mode);
      if (result) {
        rows.push({ ...row, result });
      }
    });
  });
  rows.sort((left, right) => {
    const date = left.date.localeCompare(right.date);
    if (date !== 0) {
      return date;
    }
    return (left.startMs ?? 0) - (right.startMs ?? 0);
  });
  return rows;
};

export const summarizePicksLedger = (
  ledger: PicksLedger,
  mode: PicksResultMode = "ats",
): PicksAtsTally =>
  tallyResults(gradedPicksChronology(ledger, mode).map((row) => row.result));

export const summarizePicksLast10 = (
  ledger: PicksLedger,
  mode: PicksResultMode = "ats",
): PicksAtsTally => {
  const rows = gradedPicksChronology(ledger, mode);
  return tallyResults(rows.slice(-10).map((row) => row.result));
};

export const summarizePicksNight = (
  ledger: PicksLedger,
  iso: string,
  mode: PicksResultMode = "ats",
): PicksAtsTally => {
  const token = isoDateOnly(iso);
  const rows = token ? ledger.slates[token] ?? [] : [];
  return tallyResults(
    rows
      .map((row) => effectivePicksResult(row, mode))
      .filter((result): result is PicksAtsResult => Boolean(result)),
  );
};

const pickedPicksGames = (games: PicksGame[]) =>
  games.filter((game) => game.pick === "away" || game.pick === "home");

/** Every game on the slate is a final (or a manual stamp) — not tonight’s open card. */
export const isCompletedPicksNight = (games: PicksGame[]) => {
  if (!games.length) {
    return false;
  }
  return games.every(
    (game) => game.final === true || isPicksGrade(game.gradeManual),
  );
};

export const summarizePicksGames = (
  games: PicksGame[],
  mode: PicksResultMode = "ats",
): PicksAtsTally =>
  tallyResults(
    games
      .map((game) => effectivePicksResult(game, mode))
      .filter((result): result is PicksAtsResult => Boolean(result)),
  );

/** Daily W-L-P for a finished slate. Empty on in-progress nights. */
export const formatPicksDailyGraphicRecord = (
  games: PicksGame[],
  mode: PicksResultMode = "ats",
) => {
  if (!isCompletedPicksNight(games)) {
    return "";
  }
  return formatPicksAtsRecord(summarizePicksGames(games, mode));
};

export const picksDailyRecordKicker = (iso: string, now = new Date()) => {
  const date = isoDateOnly(iso);
  if (!date) {
    return "";
  }
  const today = nbaTodayIso(now);
  if (date === today) {
    return "TODAY";
  }
  if (date === shiftIsoDate(today, -1)) {
    return "LAST NIGHT";
  }
  return picksDateLine(date);
};

export const formatPicksDailyRecordLine = (
  games: PicksGame[],
  iso: string,
  mode: PicksResultMode = "ats",
  now = new Date(),
) => {
  const record = formatPicksDailyGraphicRecord(games, mode);
  if (!record) {
    return "";
  }
  const kicker = picksDailyRecordKicker(iso, now);
  return kicker ? `${kicker} ${record}` : record;
};

export const summarizePicksUnitsPl = (
  ledger: PicksLedger,
  mode: PicksResultMode = "ats",
) =>
  gradedPicksChronology(ledger, mode).reduce(
    (sum, row) => sum + picksUnitsDelta(row.result, row.units),
    0,
  );

export const formatPicksFooter = (
  ledger: PicksLedger,
  date: string,
  mode: PicksResultMode = "ats",
) => {
  const season = formatPicksGraphicRecord(ledger, mode);
  if (!season) {
    return "";
  }
  const bits = [`${mode === "su" ? "SU" : "ATS"} ${season}`];
  const last10 = summarizePicksLast10(ledger, mode);
  const last10n = last10.wins + last10.losses + last10.pushes;
  if (last10n) {
    bits.push(`L10 ${formatPicksAtsRecord(last10)}`);
  }
  const lastNightTally = summarizePicksNight(
    ledger,
    shiftIsoDate(date, -1),
    mode,
  );
  if (lastNightTally.wins || lastNightTally.losses || lastNightTally.pushes) {
    bits.push(`LAST NIGHT ${formatPicksAtsRecord(lastNightTally)}`);
  }
  const units = formatPicksUnitsPl(summarizePicksUnitsPl(ledger, mode));
  if (units) {
    bits.push(units);
  }
  return bits.join("  ·  ");
};

const ledgerKeyFor = (game: Pick<PicksGame, "eventId" | "id">) =>
  game.eventId || `custom:${game.id}`;

const toLedgerEntry = (date: string, game: PicksGame): PicksLedgerEntry | null => {
  if (game.pick !== "away" && game.pick !== "home") {
    return null;
  }
  return {
    eventId: ledgerKeyFor(game),
    date,
    awayId: game.awayId,
    homeId: game.homeId,
    line: game.line,
    pick: game.pick,
    awayScore: game.awayScore ?? null,
    homeScore: game.homeScore ?? null,
    final: game.final === true,
    units: game.units || "1u",
    startMs: game.startMs ?? 0,
    gradeManual: isPicksGrade(game.gradeManual) ? game.gradeManual : null,
    result: effectivePicksResult(game, "ats"),
  };
};

export const upsertPicksLedger = (
  ledger: PicksLedger,
  date: string,
  games: PicksGame[],
): PicksLedger => {
  const token = isoDateOnly(date);
  if (!token) {
    return ledger;
  }
  const prev = new Map(
    (ledger.slates[token] ?? []).map((row) => [row.eventId, row]),
  );
  const nextRows: PicksLedgerEntry[] = [];
  games.forEach((game) => {
    const fresh = toLedgerEntry(token, game);
    if (!fresh) {
      return;
    }
    const older = prev.get(fresh.eventId);
    const awayScore = fresh.awayScore ?? older?.awayScore ?? null;
    const homeScore = fresh.homeScore ?? older?.homeScore ?? null;
    const final = fresh.final === true || older?.final === true;
    const merged = {
      ...fresh,
      line:
        game.lineEdited === true
          ? fresh.line
          : resolvePicksLine(older?.line, fresh.line),
      awayScore,
      homeScore,
      final,
      units: fresh.units || older?.units || "1u",
      startMs: fresh.startMs || older?.startMs || 0,
      gradeManual: isPicksGrade(fresh.gradeManual)
        ? fresh.gradeManual
        : isPicksGrade(older?.gradeManual)
          ? older?.gradeManual
          : null,
    };
    nextRows.push({
      ...merged,
      result: effectivePicksResult(merged, "ats"),
    });
  });
  const slates = { ...ledger.slates };
  if (!nextRows.length) {
    delete slates[token];
  } else {
    slates[token] = nextRows;
  }
  return { ...ledger, slates };
};

export const applyScoresToPicksLedger = (
  ledger: PicksLedger,
  date: string,
  incoming: PicksGame[],
): PicksLedger => {
  const token = isoDateOnly(date);
  const rows = token ? ledger.slates[token] : undefined;
  if (!token || !rows?.length) {
    return ledger;
  }
  const byEvent = new Map(
    incoming.filter((game) => game.eventId).map((game) => [game.eventId, game]),
  );
  const nextRows = rows.map((row) => {
    const match = byEvent.get(row.eventId);
    if (!match) {
      return row;
    }
    const awayScore = match.awayScore ?? row.awayScore ?? null;
    const homeScore = match.homeScore ?? row.homeScore ?? null;
    const final = match.final === true || row.final === true;
    const next = {
      ...row,
      line: resolvePicksLine(row.line, match.line, true),
      awayScore,
      homeScore,
      final,
    };
    return {
      ...next,
      result: effectivePicksResult(next, "ats"),
    };
  });
  return {
    ...ledger,
    slates: {
      ...ledger.slates,
      [token]: nextRows,
    },
  };
};

/** Restore saved picks onto a date’s ESPN rows (Tonight → Last night Fill). */
export const applyLedgerPicksToGames = (
  games: PicksGame[],
  ledger: PicksLedger,
  date: string,
): PicksGame[] => {
  const token = isoDateOnly(date);
  const rows = token ? ledger.slates[token] ?? [] : [];
  if (!rows.length) {
    return games;
  }
  const byEvent = new Map(rows.map((row) => [row.eventId, row]));
  return games.map((game) => {
    const entry = game.eventId ? byEvent.get(game.eventId) : undefined;
    if (!entry) {
      return game;
    }
    return {
      ...game,
      pick: game.pick ?? entry.pick,
      line: keepPicksStoredLine(game)
        ? resolvePicksLine(game.line, entry.line, true)
        : resolvePicksLine(entry.line, game.line),
      units: game.units || entry.units || "1u",
      awayScore: game.awayScore ?? entry.awayScore ?? null,
      homeScore: game.homeScore ?? entry.homeScore ?? null,
      final: game.final === true || entry.final === true,
      gradeManual: isPicksGrade(game.gradeManual)
        ? game.gradeManual
        : isPicksGrade(entry.gradeManual)
          ? entry.gradeManual
          : null,
    };
  });
};

export const applyScoresToPicksGames = (
  games: PicksGame[],
  incoming: PicksGame[],
): PicksGame[] => {
  const byEvent = new Map(
    incoming.filter((game) => game.eventId).map((game) => [game.eventId, game]),
  );
  return games.map((game) => {
    const match = game.eventId ? byEvent.get(game.eventId) : undefined;
    if (!match) {
      return game;
    }
    return {
      ...game,
      awayScore: match.awayScore ?? game.awayScore ?? null,
      homeScore: match.homeScore ?? game.homeScore ?? null,
      final: match.final === true || game.final === true,
    };
  });
};

export const ungradedPicksDates = (ledger: PicksLedger) =>
  Object.entries(ledger.slates)
    .filter(([, rows]) =>
      rows.some(
        (row) => row.pick && row.result == null && row.eventId && !row.eventId.startsWith("custom:"),
      ),
    )
    .map(([date]) => date);

export const normalizePicksLedger = (value: unknown): PicksLedger => {
  const root = rec(value);
  const slates = rec(root?.slates);
  if (!slates) {
    return emptyPicksLedger();
  }
  const next: Record<string, PicksLedgerEntry[]> = {};
  Object.entries(slates).forEach(([date, rows]) => {
    const token = isoDateOnly(date);
    if (!token || !Array.isArray(rows)) {
      return;
    }
    const list = rows
      .map((row) => {
        const item = rec(row);
        if (!item || (item.pick !== "away" && item.pick !== "home")) {
          return null;
        }
        const line = item.line == null || item.line === "" ? null : finiteNumber(item.line);
        const awayScore =
          item.awayScore == null || item.awayScore === ""
            ? null
            : finiteNumber(item.awayScore);
        const homeScore =
          item.homeScore == null || item.homeScore === ""
            ? null
            : finiteNumber(item.homeScore);
        const final = item.final === true;
        const pick = item.pick as PicksSide;
        return {
          eventId: textOf(item.eventId) || `custom:${textOf(item.id) || date}`,
          date: token,
          awayId: resolvePicksTeam(textOf(item.awayId)),
          homeId: resolvePicksTeam(textOf(item.homeId)),
          line,
          pick,
          awayScore,
          homeScore,
          final,
          units: textOf(item.units) || "1u",
          startMs: finiteNumber(item.startMs) ?? 0,
          gradeManual: isPicksGrade(item.gradeManual) ? item.gradeManual : null,
          result: effectivePicksResult(
            {
              pick,
              line,
              awayScore,
              homeScore,
              final,
              gradeManual: isPicksGrade(item.gradeManual) ? item.gradeManual : null,
            },
            "ats",
          ),
        } as PicksLedgerEntry;
      })
      .filter((row): row is PicksLedgerEntry => Boolean(row));
    if (list.length) {
      next[token] = list;
    }
  });
  const adjustRow = rec(root?.adjust);
  return {
    slates: next,
    adjust: {
      wins: truncInt(adjustRow?.wins),
      losses: truncInt(adjustRow?.losses),
      pushes: truncInt(adjustRow?.pushes),
    },
  };
};

export const formatPicksTotal = (total?: number | null) => {
  if (total == null || !Number.isFinite(total)) {
    return "";
  }
  return `O/U ${total}`;
};

export const picksMl = (game: PicksGame, side: PicksSide) =>
  (side === "away" ? game.awayMl : game.homeMl) || "";

export const picksJuiceOrMove = (game: PicksGame, side: PicksSide) => {
  if (game.lineEdited) {
    return "↗";
  }
  return (side === "away" ? game.awayJuice : game.homeJuice) || "";
};

export const nextPicksUnits = (current?: string) => {
  const index = PICKS_UNITS.indexOf(
    (current as (typeof PICKS_UNITS)[number]) ?? "1u",
  );
  const from = index >= 0 ? index : 0;
  return PICKS_UNITS[(from + 1) % PICKS_UNITS.length];
};

export const picksShortName = (teamId: string) => {
  const team = getTeam(teamId);
  if (!team) {
    return teamId || "TEAM";
  }
  const short = team.shortName.toUpperCase();
  if (short === "TRAIL BLAZERS") {
    return "BLAZERS";
  }
  if (short === "TIMBERWOLVES") {
    return "T-WOLVES";
  }
  return short;
};

/** Home name is `@ LAKERS` — never a trailing `LAKERS @`. */
export const picksNameLabel = (teamId: string, side: PicksSide) => {
  const name = picksShortName(teamId);
  if (!name) {
    return "";
  }
  return side === "home" ? `@ ${name}` : name;
};

export const picksRecordLine = (record?: string, last10?: string) => {
  const rec = (record ?? "").trim();
  const ten = (last10 ?? "").trim();
  const placeholder = !rec || /^0-0(?:-0)?$/u.test(rec);
  if (placeholder) {
    return "";
  }
  if (ten && !/^0-0(?:-0)?$/u.test(ten)) {
    return `${rec} · L10 ${ten}`;
  }
  return rec;
};

export const parsePicksLineInput = (raw: string): number | null | undefined => {
  const token = raw
    .trim()
    .toUpperCase()
    .replace(/[−–—]/g, "-")
    .replace(/\s+/g, "");
  if (!token) {
    return null;
  }
  if (
    token === "PK" ||
    token === "PICK" ||
    token === "PICKEM" ||
    token === "PICK'EM" ||
    token === "EVEN"
  ) {
    return 0;
  }
  const match = token.match(/^([+-]?)(\d+(?:\.\d+)?)$/);
  if (!match) {
    return undefined;
  }
  const value = Number(`${match[1] ?? ""}${match[2]}`);
  return Number.isFinite(value) ? value : undefined;
};

const parseDetailsAwayLine = (
  details: string,
  awayId: string,
  homeId: string,
): number | null => {
  const token = details.trim().toUpperCase();
  if (!token) {
    return null;
  }
  if (token === "EVEN" || token === "PK" || token === "PICK") {
    return 0;
  }
  const match = token.match(/^([A-Z]{2,4})\s*([+-]?\d+(?:\.\d+)?)$/);
  if (!match) {
    return null;
  }
  const team = resolvePicksTeam(match[1] ?? "");
  const spread = Number(match[2]);
  if (!team || !Number.isFinite(spread)) {
    return null;
  }
  if (team === awayId) {
    return spread;
  }
  if (team === homeId) {
    return -spread;
  }
  return null;
};

/** Away spread from ESPN odds. Returns null when the board has no real line. */
export const parseEspnAwayLine = (
  competition: unknown,
  awayId: string,
  homeId: string,
): number | null => {
  const item = rec(competition);
  const oddsList = Array.isArray(item?.odds) ? item.odds : [];
  if (!oddsList.length) {
    return null;
  }
  const odds = rec(oddsList[0]);
  if (!odds) {
    return null;
  }
  const fromDetails = parseDetailsAwayLine(textOf(odds.details), awayId, homeId);
  if (fromDetails != null) {
    return fromDetails;
  }
  const awayListed = finiteNumber(rec(odds.awayTeamOdds)?.spread);
  if (awayListed != null) {
    return awayListed;
  }
  const homeListed = finiteNumber(rec(odds.homeTeamOdds)?.spread);
  if (homeListed != null) {
    return -homeListed;
  }
  const spread = finiteNumber(odds.spread);
  if (spread != null) {
    return -spread;
  }
  return null;
};

const parseAmericanOdds = (value: unknown): string => {
  const token = textOf(value);
  if (/^[+-]\d+$/.test(token)) {
    return token;
  }
  return "";
};

const closeOdds = (side: unknown): string => {
  const item = rec(side);
  const close = rec(item?.close);
  return parseAmericanOdds(close?.odds) || parseAmericanOdds(item?.odds);
};

const firstOdds = (competition: unknown) => {
  const odds = rec(competition)?.odds;
  return rec(Array.isArray(odds) ? odds[0] : null);
};

export const parseEspnTotal = (competition: unknown): number | null =>
  finiteNumber(firstOdds(competition)?.overUnder);

export const parseEspnMoneyline = (
  competition: unknown,
  side: PicksSide,
): string => {
  const money = rec(firstOdds(competition)?.moneyline);
  return closeOdds(side === "away" ? money?.away : money?.home);
};

export const parseEspnJuice = (
  competition: unknown,
  side: PicksSide,
): string => {
  const spread = rec(firstOdds(competition)?.pointSpread);
  return closeOdds(side === "away" ? spread?.away : spread?.home);
};

export const parseEspnRecord = (
  competitor: unknown,
  kind: "total" | "lastten" | "home" | "road",
): string => {
  const records = Array.isArray(rec(competitor)?.records)
    ? (rec(competitor)!.records as unknown[])
    : [];
  const match = records.find((row) => {
    const item = rec(row);
    const type = textOf(item?.type).toLowerCase();
    const name = textOf(item?.name).toLowerCase();
    if (kind === "lastten") {
      return type === "lastten" || name.includes("last 10") || name.includes("last ten");
    }
    return type === kind || name === kind;
  });
  return textOf(rec(match)?.summary);
};

export const parseEspnScore = (competitor: unknown): number | null => {
  const side = rec(competitor);
  const raw = side?.score;
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return raw;
  }
  const token = textOf(raw);
  if (!token) {
    return null;
  }
  const parsed = Number(token);
  return Number.isFinite(parsed) ? parsed : null;
};

export const parseEspnCompleted = (
  event: unknown,
  competition: unknown,
): boolean => {
  const status =
    rec(rec(event)?.status)?.type ?? rec(rec(competition)?.status)?.type;
  const item = rec(status);
  if (!item) {
    return false;
  }
  if (item.completed === true) {
    return true;
  }
  const state = textOf(item.state).toLowerCase();
  const name = textOf(item.name).toUpperCase();
  const desc = textOf(item.description).toUpperCase();
  return (
    state === "post" ||
    name === "STATUS_FINAL" ||
    name.endsWith("_FINAL") ||
    desc === "FINAL"
  );
};

export const parseEspnStartMs = (event: unknown, competition: unknown): number => {
  const iso = textOf(rec(event)?.date) || textOf(rec(competition)?.date);
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
};

export const picksStartMs = (game: Pick<PicksGame, "startMs">) => {
  const ms = game.startMs;
  if (typeof ms === "number" && Number.isFinite(ms) && ms > 0) {
    return ms;
  }
  return Number.MAX_SAFE_INTEGER;
};

export const sortPicksGames = (games: PicksGame[]) =>
  [...games].sort((left, right) => {
    const start = picksStartMs(left) - picksStartMs(right);
    if (start !== 0) {
      return start;
    }
    const away = left.awayId.localeCompare(right.awayId);
    if (away !== 0) {
      return away;
    }
    return left.homeId.localeCompare(right.homeId);
  });

export const parseEspnTip = (event: unknown, competition: unknown): string => {
  const status = rec(rec(event)?.status)?.type ?? rec(rec(competition)?.status)?.type;
  const shortDetail = textOf(rec(status)?.shortDetail) || textOf(rec(status)?.detail);
  const cleaned = shortDetail
    .replace(/^\d{1,2}\/\d{1,2}\s*[-–]\s*/u, "")
    .replace(/\s*(EDT|EST|ET)\s*$/i, " ET")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
  if (/\d/.test(cleaned) && /AM|PM/i.test(cleaned)) {
    return cleaned.replace(/\s+/g, " ").replace(/\s*[AP]M\s*/i, " ").replace(/\s+/g, " ").trim();
  }
  const iso = textOf(rec(event)?.date) || textOf(rec(competition)?.date);
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .toUpperCase()
    .replace(" ", "")
    .replace(/\s*[AP]M/i, "")
    .trim() + " ET";
};

export const parseEspnNationalTv = (competition: unknown): string => {
  const names: string[] = [];
  const item = rec(competition);
  const broadcasts = Array.isArray(item?.broadcasts) ? item.broadcasts : [];
  broadcasts.forEach((row) => {
    const list = rec(row)?.names;
    if (Array.isArray(list)) {
      list.forEach((name) => names.push(textOf(name)));
    }
  });
  const geo = Array.isArray(item?.geoBroadcasts) ? item.geoBroadcasts : [];
  geo.forEach((row) => {
    names.push(textOf(rec(rec(row)?.media)?.shortName));
  });
  const hit = names.find((name) => NATIONAL_TV.has(name.toUpperCase().replace(/\s+/g, " ")));
  if (!hit) {
    return "";
  }
  const token = hit.toUpperCase();
  if (token === "NBATV" || token === "NBA") {
    return "NBA TV";
  }
  return token;
};

export const parsePicksScoreboard = (
  payload: unknown,
  slateDate: string,
): PicksGame[] => {
  const root = rec(payload);
  const events = Array.isArray(root?.events) ? root.events : [];
  const games: PicksGame[] = [];
  events.forEach((event) => {
    const item = rec(event);
    const competition = rec(
      Array.isArray(item?.competitions) ? item.competitions[0] : null,
    );
    const competitors = Array.isArray(competition?.competitors)
      ? competition.competitors
      : [];
    let homeId = "";
    let awayId = "";
    let homeRow: unknown = null;
    let awayRow: unknown = null;
    competitors.forEach((row) => {
      const side = rec(row);
      const team = rec(side?.team);
      const id = resolvePicksTeam(textOf(team?.abbreviation));
      if (!id) {
        return;
      }
      if (textOf(side?.homeAway) === "home") {
        homeId = id;
        homeRow = row;
      } else {
        awayId = id;
        awayRow = row;
      }
    });
    if (!homeId || !awayId) {
      return;
    }
    games.push({
      id: newPicksRowId(),
      eventId: textOf(item?.id),
      awayId,
      homeId,
      line: parseEspnAwayLine(competition, awayId, homeId),
      pick: null,
      startMs: parseEspnStartMs(event, competition),
      tip: parseEspnTip(event, competition),
      awayRecord: parseEspnRecord(awayRow, "total"),
      homeRecord: parseEspnRecord(homeRow, "total"),
      awayLast10: parseEspnRecord(awayRow, "lastten"),
      homeLast10: parseEspnRecord(homeRow, "lastten"),
      total: parseEspnTotal(competition),
      awayMl: parseEspnMoneyline(competition, "away"),
      homeMl: parseEspnMoneyline(competition, "home"),
      awayJuice: parseEspnJuice(competition, "away"),
      homeJuice: parseEspnJuice(competition, "home"),
      tv: parseEspnNationalTv(competition),
      units: "1u",
      awayScore: parseEspnScore(awayRow),
      homeScore: parseEspnScore(homeRow),
      final: parseEspnCompleted(event, competition),
    });
  });
  void slateDate;
  return sortPicksGames(games);
};

export const fetchPicksSlate = async (iso: string): Promise<PicksGame[]> => {
  const date = isoDateOnly(iso) || nbaTodayIso();
  try {
    const response = await fetch(PICKS_SCOREBOARD_URL(date), {
      mode: "cors",
      credentials: "omit",
    });
    if (!response.ok) {
      return [];
    }
    return parsePicksScoreboard(await response.json(), date);
  } catch {
    return [];
  }
};

/** Closing away line from the event odds doc. Null when ESPN has none — never invented. */
export const parseEspnEventOddsAwayLine = (
  payload: unknown,
  awayId: string,
  homeId: string,
): number | null => parseEspnAwayLine({ odds: [payload] }, awayId, homeId);

/** `pickcenter` on the site.web.api summary — CORS-safe close after the scoreboard drops odds. */
export const parseEspnSummaryAwayLine = (
  payload: unknown,
  awayId: string,
  homeId: string,
): number | null => {
  const root = rec(payload);
  const pickcenter = Array.isArray(root?.pickcenter) ? root.pickcenter : [];
  if (pickcenter.length) {
    return parseEspnAwayLine({ odds: pickcenter }, awayId, homeId);
  }
  const header = rec(root?.header);
  const competition = rec(
    Array.isArray(header?.competitions) ? header.competitions[0] : null,
  );
  return parseEspnAwayLine(competition, awayId, homeId);
};

export const fetchPicksEventAwayLine = async (
  eventId: string,
  awayId: string,
  homeId: string,
): Promise<number | null> => {
  const id = textOf(eventId);
  if (!id || id.startsWith("custom:")) {
    return null;
  }
  try {
    const summary = await fetch(PICKS_EVENT_SUMMARY_URL(id), {
      mode: "cors",
      credentials: "omit",
    });
    if (summary.ok) {
      const fromSummary = parseEspnSummaryAwayLine(
        await summary.json(),
        awayId,
        homeId,
      );
      if (fromSummary != null) {
        return fromSummary;
      }
    }
  } catch {
    /* Pages blocks core.api; summary is the CORS path. */
  }
  try {
    const response = await fetch(PICKS_EVENT_ODDS_URL(id), {
      mode: "cors",
      credentials: "omit",
    });
    if (!response.ok) {
      return null;
    }
    return parseEspnEventOddsAwayLine(await response.json(), awayId, homeId);
  } catch {
    return null;
  }
};

/** Fill rows that lost their spread after the scoreboard dropped odds. Skip if ESPN has none. */
export const fetchMissingPicksLines = async (
  games: PicksGame[],
): Promise<PicksGame[]> => {
  const missing = games.filter(
    (game) =>
      (game.line == null || !Number.isFinite(game.line)) &&
      Boolean(game.eventId) &&
      !game.eventId.startsWith("custom:") &&
      game.custom !== true,
  );
  if (!missing.length) {
    return games;
  }
  const recovered = await Promise.all(
    missing.map(async (game) => {
      const line = await fetchPicksEventAwayLine(
        game.eventId,
        game.awayId,
        game.homeId,
      );
      return [game.eventId, line] as const;
    }),
  );
  const byEvent = new Map(
    recovered.filter(([, line]) => line != null && Number.isFinite(line)),
  );
  if (!byEvent.size) {
    return games;
  }
  return games.map((game) => {
    if (game.line != null && Number.isFinite(game.line)) {
      return game;
    }
    const line = game.eventId ? byEvent.get(game.eventId) : undefined;
    return line == null ? game : { ...game, line };
  });
};

const starterNameOf = (athlete: Record<string, unknown> | null) =>
  textOf(athlete?.displayName) ||
  textOf(athlete?.shortName) ||
  textOf(athlete?.fullName);

const PICKS_PROJECTED_POSITIONS = ["pg", "sg", "sf", "pf", "c"] as const;

const SKIP_PROJECTED_INJURY = new Set(["OUT", "REST", "DOUBTFUL"]);

const injuryStatusOf = (
  athlete: Record<string, unknown> | null,
  override?: string,
) => {
  if (override) {
    return override;
  }
  const rows = Array.isArray(athlete?.injuries) ? athlete.injuries : [];
  for (const row of rows) {
    const item = rec(row);
    const status =
      normalizeInjuryKicker(textOf(item?.status)) ??
      normalizeInjuryKicker(textOf(rec(item?.type)?.description)) ??
      normalizeInjuryKicker(textOf(rec(item?.type)?.abbreviation));
    if (status) {
      return status;
    }
  }
  return "";
};

/** Game-night OUT/GTD from the event summary — not boxscore starters. */
export const parseEspnEventInjuries = (
  payload: unknown,
): Record<string, string> => {
  const groups = Array.isArray(rec(payload)?.injuries)
    ? (rec(payload)?.injuries as unknown[])
    : [];
  const out: Record<string, string> = {};
  for (const group of groups) {
    const rows = Array.isArray(rec(group)?.injuries)
      ? (rec(group)?.injuries as unknown[])
      : [];
    for (const row of rows) {
      const item = rec(row);
      const athlete = rec(item?.athlete);
      const athleteId = textOf(athlete?.id);
      const status =
        normalizeInjuryKicker(textOf(item?.status)) ??
        normalizeInjuryKicker(textOf(rec(item?.type)?.description));
      if (athleteId && status) {
        out[athleteId] = status;
      }
    }
  }
  return out;
};

/**
 * ESPN depth-chart projected five, skipping OUT/REST/Doubtful and never
 * inventing unnamed players. GTD/Questionable stay in the five with a tag.
 */
export const parseEspnProjectedStarters = (
  payload: unknown,
  eventInjuries: Record<string, string> = {},
): PicksStarter[] => {
  const root = rec(payload);
  const charts = Array.isArray(root?.depthchart) ? root.depthchart : [];
  const chart = rec(charts[0]);
  const positions = rec(chart?.positions);
  if (!positions) {
    return [];
  }
  const used = new Set<string>();
  const five: PicksStarter[] = [];
  for (const pos of PICKS_PROJECTED_POSITIONS) {
    const athletes = Array.isArray(rec(positions[pos])?.athletes)
      ? (rec(positions[pos])?.athletes as unknown[])
      : [];
    for (const row of athletes) {
      const athlete = rec(row);
      const name = starterNameOf(athlete);
      if (!name) {
        continue;
      }
      const athleteId = textOf(athlete?.id);
      const key = athleteId || name.toLowerCase();
      if (used.has(key)) {
        continue;
      }
      const status = injuryStatusOf(athlete, eventInjuries[athleteId]);
      if (status && SKIP_PROJECTED_INJURY.has(status)) {
        continue;
      }
      used.add(key);
      five.push({
        name,
        athleteId,
        position: pos.toUpperCase(),
        status: status || undefined,
      });
      break;
    }
  }
  return five;
};

const espnIdForPicksTeam = (teamId: string) => ESPN_TEAM_IDS[teamId] ?? 0;

/** Most recent completed game for that club, never the current event. */
export const parseEspnLastCompletedEventId = (
  payload: unknown,
  teamId: string,
  excludeEventId = "",
) => {
  const groups = Array.isArray(rec(payload)?.lastFiveGames)
    ? (rec(payload)?.lastFiveGames as unknown[])
    : [];
  const skip = textOf(excludeEventId);
  let bestId = "";
  let bestMs = -1;
  for (const group of groups) {
    const block = rec(group);
    const abbrev = resolvePicksTeam(textOf(rec(block?.team)?.abbreviation));
    if (abbrev !== teamId) {
      continue;
    }
    const events = Array.isArray(block?.events) ? (block.events as unknown[]) : [];
    for (const row of events) {
      const item = rec(row);
      const id = textOf(item?.id);
      if (!id || id === skip) {
        continue;
      }
      if (!textOf(item?.gameResult) && !textOf(item?.score)) {
        continue;
      }
      const ms = Date.parse(textOf(item?.gameDate)) || 0;
      if (ms >= bestMs) {
        bestMs = ms;
        bestId = id;
      }
    }
  }
  return bestId;
};

interface PicksRotationPlayer {
  name: string;
  athleteId: string;
  starter: boolean;
  minutes: number;
  didNotPlay: boolean;
}

export const parseEspnBoxscoreRotation = (
  payload: unknown,
  teamId: string,
): PicksRotationPlayer[] => {
  const groups = Array.isArray(rec(rec(payload)?.boxscore)?.players)
    ? (rec(rec(payload)?.boxscore)?.players as unknown[])
    : [];
  const out: PicksRotationPlayer[] = [];
  for (const group of groups) {
    const row = rec(group);
    const abbrev = resolvePicksTeam(textOf(rec(row?.team)?.abbreviation));
    if (abbrev !== teamId) {
      continue;
    }
    const blocks = Array.isArray(row?.statistics) ? (row.statistics as unknown[]) : [];
    for (const block of blocks) {
      const labels = Array.isArray(rec(block)?.labels)
        ? (rec(block)?.labels as unknown[]).map((label) => String(label).toUpperCase())
        : [];
      const minIndex = labels.indexOf("MIN");
      const athletes = Array.isArray(rec(block)?.athletes)
        ? (rec(block)?.athletes as unknown[])
        : [];
      for (const item of athletes) {
        const entry = rec(item);
        const athlete = rec(entry?.athlete);
        const name = starterNameOf(athlete);
        if (!name) {
          continue;
        }
        const stats = Array.isArray(entry?.stats) ? (entry.stats as unknown[]) : [];
        const minutes =
          minIndex >= 0 ? Number.parseFloat(String(stats[minIndex] ?? "0")) || 0 : 0;
        out.push({
          name,
          athleteId: textOf(athlete?.id),
          starter: entry?.starter === true,
          minutes,
          didNotPlay: entry?.didNotPlay === true,
        });
      }
    }
  }
  return out;
};

/** Prior-game named rotation, injuries applied — never the current boxscore. */
export const projectPicksFiveFromRotation = (
  rotation: PicksRotationPlayer[],
  eventInjuries: Record<string, string> = {},
): PicksStarter[] => {
  const eligible = (player: PicksRotationPlayer) => {
    if (player.didNotPlay) {
      return false;
    }
    const status = eventInjuries[player.athleteId];
    return !(status && SKIP_PROJECTED_INJURY.has(status));
  };
  const used = new Set<string>();
  const take = (player: PicksRotationPlayer): PicksStarter => {
    const key = player.athleteId || player.name.toLowerCase();
    used.add(key);
    const status = eventInjuries[player.athleteId];
    return {
      name: player.name,
      athleteId: player.athleteId,
      status: status || undefined,
    };
  };
  const five: PicksStarter[] = [];
  for (const player of rotation) {
    if (five.length >= 5) {
      break;
    }
    const key = player.athleteId || player.name.toLowerCase();
    if (!player.starter || used.has(key) || !eligible(player)) {
      continue;
    }
    five.push(take(player));
  }
  const bench = [...rotation]
    .filter((player) => !player.starter)
    .sort((a, b) => b.minutes - a.minutes);
  for (const player of bench) {
    if (five.length >= 5) {
      break;
    }
    const key = player.athleteId || player.name.toLowerCase();
    if (used.has(key) || !eligible(player)) {
      continue;
    }
    five.push(take(player));
  }
  return five;
};

export const fetchPicksEventSummary = async (
  eventId: string,
): Promise<unknown> => {
  const id = textOf(eventId);
  if (!id || id.startsWith("custom:")) {
    return null;
  }
  try {
    const response = await fetch(PICKS_EVENT_SUMMARY_URL(id), {
      mode: "cors",
      credentials: "omit",
    });
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch {
    return null;
  }
};

const fetchPicksDepthChartsDirect = async (
  espnIds: number[],
): Promise<Record<string, unknown>> => {
  const entries = await Promise.all(
    espnIds.map(async (id) => {
      try {
        const response = await fetch(PICKS_TEAM_DEPTHCHART_URL(id), {
          mode: "cors",
          credentials: "omit",
        });
        if (!response.ok) {
          return [String(id), null] as const;
        }
        return [String(id), await response.json()] as const;
      } catch {
        return [String(id), null] as const;
      }
    }),
  );
  return Object.fromEntries(entries.filter(([, payload]) => payload));
};

export const fetchPicksDepthCharts = async (
  espnIds: number[],
): Promise<Record<string, unknown>> => {
  const ids = [...new Set(espnIds.filter((id) => id >= 1 && id <= 30))];
  if (!ids.length) {
    return {};
  }
  try {
    const response = await fetch(PICKS_DEPTHCHARTS_PROXY_URL(ids), {
      credentials: "omit",
    });
    if (response.ok) {
      const body = rec(await response.json());
      const charts = rec(body?.depthcharts);
      if (charts && Object.keys(charts).length) {
        return charts;
      }
    }
  } catch {
    /* Local Vite has no Pages function — fall through to ESPN CORS. */
  }
  return fetchPicksDepthChartsDirect(ids);
};

export const picksLineupKey = (game: {
  eventId: string;
  awayId: string;
  homeId: string;
}) => `${game.eventId}|${game.awayId}|${game.homeId}`;

export const findPicksLineup = (
  lineups: PicksNightLineupGame[],
  game: { eventId: string; awayId: string; homeId: string },
) => {
  const key = picksLineupKey(game);
  return lineups.find((row) => picksLineupKey(row) === key) ?? null;
};

const projectedFiveForTeam = (
  teamId: string,
  eventInjuries: Record<string, string>,
  depthcharts: Record<string, unknown>,
  previousSummary: unknown,
) => {
  const fromDepth = parseEspnProjectedStarters(
    depthcharts[String(espnIdForPicksTeam(teamId))],
    eventInjuries,
  );
  if (fromDepth.length >= 5) {
    return fromDepth;
  }
  const rotation = parseEspnBoxscoreRotation(previousSummary, teamId);
  if (!rotation.length) {
    return fromDepth;
  }
  const fromPrior = projectPicksFiveFromRotation(rotation, eventInjuries);
  return fromPrior.length >= 5 ? fromPrior : fromDepth;
};

/** Scoreboard matchups, then ESPN projected fives (injuries applied). */
export const fetchPicksNightLineups = async (
  games: Array<Pick<PicksGame, "eventId" | "awayId" | "homeId">>,
): Promise<PicksNightLineupGame[]> => {
  const rows = games.filter((game) => game.awayId && game.homeId);
  const eventIds = [
    ...new Set(
      rows
        .map((game) => textOf(game.eventId))
        .filter((id) => id && !id.startsWith("custom:")),
    ),
  ];
  const espnIds = [
    ...new Set(
      rows.flatMap((game) => [
        espnIdForPicksTeam(game.awayId),
        espnIdForPicksTeam(game.homeId),
      ]),
    ),
  ].filter((id) => id >= 1);
  const [summaryEntries, depthcharts] = await Promise.all([
    Promise.all(
      eventIds.map(async (eventId) => {
        const summary = await fetchPicksEventSummary(eventId);
        return [eventId, summary] as const;
      }),
    ),
    fetchPicksDepthCharts(espnIds),
  ]);
  const summaries = new Map(summaryEntries);
  const prevIds = [
    ...new Set(
      rows.flatMap((game) => {
        const summary = game.eventId ? summaries.get(game.eventId) : null;
        return [
          parseEspnLastCompletedEventId(summary, game.awayId, game.eventId),
          parseEspnLastCompletedEventId(summary, game.homeId, game.eventId),
        ].filter(Boolean);
      }),
    ),
  ];
  const prevEntries = await Promise.all(
    prevIds.map(async (eventId) => {
      const summary = await fetchPicksEventSummary(eventId);
      return [eventId, summary] as const;
    }),
  );
  const previous = new Map(prevEntries);
  const seen = new Set<string>();
  const next: PicksNightLineupGame[] = [];
  for (const game of rows) {
    const key = picksLineupKey(game);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    const summary = game.eventId ? summaries.get(game.eventId) : null;
    const eventInjuries = parseEspnEventInjuries(summary);
    const awayPrevId = parseEspnLastCompletedEventId(
      summary,
      game.awayId,
      game.eventId,
    );
    const homePrevId = parseEspnLastCompletedEventId(
      summary,
      game.homeId,
      game.eventId,
    );
    next.push({
      eventId: game.eventId,
      awayId: game.awayId,
      homeId: game.homeId,
      awayStarters: projectedFiveForTeam(
        game.awayId,
        eventInjuries,
        depthcharts,
        previous.get(awayPrevId),
      ),
      homeStarters: projectedFiveForTeam(
        game.homeId,
        eventInjuries,
        depthcharts,
        previous.get(homePrevId),
      ),
    });
  }
  return next;
};

export const picksLineupStatusMessage = (lineups: PicksNightLineupGame[]) => {
  if (!lineups.length) {
    return "No games on that night yet.";
  }
  if (lineups.length === 1) {
    const game = lineups[0]!;
    if (!game.awayStarters.length && !game.homeStarters.length) {
      return `No ESPN projected lineup yet for ${game.awayId} @ ${game.homeId}.`;
    }
    const missing = [
      !game.awayStarters.length ? game.awayId : "",
      !game.homeStarters.length ? game.homeId : "",
    ].filter(Boolean);
    if (!missing.length) {
      return null;
    }
    return `No ESPN projected lineup yet for ${game.awayId} @ ${game.homeId}.`;
  }
  const missing = lineups.flatMap((game) => {
    const names: string[] = [];
    if (!game.awayStarters.length) {
      names.push(game.awayId);
    }
    if (!game.homeStarters.length) {
      names.push(game.homeId);
    }
    return names;
  });
  if (!missing.length) {
    return null;
  }
  if (missing.length === lineups.length * 2) {
    return "No ESPN projected lineups for that night yet.";
  }
  return `No ESPN projected lineup yet for ${missing.join(", ")}.`;
};

/** Refresh live lines, then put ledger spreads back if ESPN’s board went blank. */
export const restorePicksLines = (
  current: PicksGame[],
  incoming: PicksGame[],
  ledger: PicksLedger,
  date: string,
): PicksGame[] =>
  applyLedgerPicksToGames(refreshPicksLines(current, incoming), ledger, date);

export const emptyPicksGame = (): PicksGame => ({
  id: newPicksRowId(),
  eventId: "",
  awayId: "",
  homeId: "",
  line: null,
  pick: null,
  custom: true,
  units: "1u",
  startMs: 0,
});

export const isPicksRowEdited = (game: PicksGame) =>
  game.custom === true ||
  game.lineEdited === true ||
  game.teamsEdited === true ||
  !game.eventId;

export const togglePicksPick = (game: PicksGame, side: PicksSide): PicksGame => {
  const pick = game.pick === side ? null : side;
  return {
    ...game,
    pick,
    locked: pick ? game.locked : false,
  };
};

export const setPicksLine = (game: PicksGame, line: number | null): PicksGame => ({
  ...game,
  line,
  lineEdited: true,
});

/** Commit a typed number for that side (the ticket you clicked, else the pick). */
export const setPicksDisplayedLine = (
  game: PicksGame,
  displayed: number | null,
  side?: PicksSide | null,
): PicksGame =>
  setPicksLine(game, awayLineFromDisplayed(displayed, side ?? game.pick));

export const setPicksLock = (games: PicksGame[], gameId: string): PicksGame[] =>
  games.map((game) => ({
    ...game,
    locked: game.id === gameId ? !game.locked : false,
  }));

export const cyclePicksUnits = (game: PicksGame): PicksGame => ({
  ...game,
  units: nextPicksUnits(game.units),
});

export const setPicksTeam = (
  game: PicksGame,
  side: PicksSide,
  teamId: string,
): PicksGame => {
  const nextId = resolvePicksTeam(teamId);
  const currentId = side === "away" ? game.awayId : game.homeId;
  if (nextId === currentId) {
    return game;
  }
  const pick = game.pick === side && nextId !== currentId ? null : game.pick;
  return {
    ...game,
    awayId: side === "away" ? nextId : game.awayId,
    homeId: side === "home" ? nextId : game.homeId,
    pick,
    teamsEdited: true,
    custom: game.custom === true || !game.eventId,
  };
};

const mergePicksRow = (prev: PicksGame, incoming: PicksGame): PicksGame => {
  const awayId = prev.teamsEdited ? prev.awayId : incoming.awayId;
  const homeId = prev.teamsEdited ? prev.homeId : incoming.homeId;
  const line = resolvePicksLine(
    prev.line,
    incoming.line,
    keepPicksStoredLine(prev),
  );
  let pick = prev.pick;
  if (pick === "away" && awayId !== prev.awayId) {
    pick = null;
  }
  if (pick === "home" && homeId !== prev.homeId) {
    pick = null;
  }
  return {
    ...incoming,
    id: prev.id,
    awayId,
    homeId,
    line,
    pick,
    lineEdited: prev.lineEdited === true,
    teamsEdited: prev.teamsEdited === true,
    custom: prev.custom === true,
    eventId: incoming.eventId || prev.eventId,
    locked: prev.locked === true,
    units: prev.units || incoming.units || "1u",
    awayScore: incoming.awayScore ?? prev.awayScore ?? null,
    homeScore: incoming.homeScore ?? prev.homeScore ?? null,
    final: incoming.final === true || prev.final === true,
    notes: prev.notes || incoming.notes,
    confidence: prev.confidence ?? incoming.confidence,
    gradeManual: isPicksGrade(prev.gradeManual) ? prev.gradeManual : null,
  };
};

const matchIncomingPicksRow = (
  prev: PicksGame,
  byEvent: Map<string, PicksGame>,
  byMatchup: Map<string, PicksGame>,
) =>
  (prev.eventId ? byEvent.get(prev.eventId) : undefined) ??
  (prev.awayId && prev.homeId
    ? byMatchup.get(`${prev.awayId}|${prev.homeId}`)
    : undefined);

/** Same rows; latest ESPN line on unedited/unlocked games. Never invents a line. */
export const refreshPicksLines = (
  current: PicksGame[],
  incoming: PicksGame[],
): PicksGame[] => {
  if (!incoming.length) {
    return current;
  }
  const byEvent = new Map<string, PicksGame>();
  const byMatchup = new Map<string, PicksGame>();
  incoming.forEach((row) => {
    if (row.eventId) {
      byEvent.set(row.eventId, row);
    }
    if (row.awayId && row.homeId) {
      byMatchup.set(`${row.awayId}|${row.homeId}`, row);
    }
  });
  return current.map((prev) => {
    const match = matchIncomingPicksRow(prev, byEvent, byMatchup);
    if (!match) {
      return prev;
    }
    const keepLine = keepPicksStoredLine(prev);
    const line = resolvePicksLine(prev.line, match.line, keepLine);
    const heldLine = keepLine || match.line == null;
    return {
      ...prev,
      eventId: match.eventId || prev.eventId,
      line,
      awayJuice: heldLine ? prev.awayJuice : match.awayJuice,
      homeJuice: heldLine ? prev.homeJuice : match.homeJuice,
      total: heldLine ? prev.total : match.total,
      awayMl: heldLine ? prev.awayMl : match.awayMl,
      homeMl: heldLine ? prev.homeMl : match.homeMl,
      tip: match.tip || prev.tip,
      tv: match.tv || prev.tv,
      startMs: match.startMs ?? prev.startMs,
      awayScore: match.awayScore ?? prev.awayScore ?? null,
      homeScore: match.homeScore ?? prev.homeScore ?? null,
      final: match.final === true || prev.final === true,
    };
  });
};

export const mergePicksFill = (
  current: PicksGame[],
  incoming: PicksGame[],
): PicksGame[] => {
  const byEvent = new Map<string, PicksGame>();
  current.forEach((game) => {
    if (game.eventId) {
      byEvent.set(game.eventId, game);
    }
  });
  const consumed = new Set<string>();
  const next = incoming.map((row) => {
    const prev = row.eventId ? byEvent.get(row.eventId) : undefined;
    if (!prev) {
      return row;
    }
    consumed.add(prev.id);
    return mergePicksRow(prev, row);
  });
  current.forEach((game) => {
    if (consumed.has(game.id)) {
      return;
    }
    if (isPicksRowEdited(game)) {
      next.push(game);
    }
  });
  return sortPicksGames(next);
};

/** Re-apply slate data to one row, dropping that row's manual flags. */
export const refillPicksRow = (
  game: PicksGame,
  incoming: PicksGame[],
): PicksGame => {
  const match = game.eventId
    ? incoming.find((row) => row.eventId === game.eventId)
    : undefined;
  if (!match) {
    return game;
  }
  let pick = game.pick;
  if (pick === "away" && match.awayId !== game.awayId) {
    pick = null;
  }
  if (pick === "home" && match.homeId !== game.homeId) {
    pick = null;
  }
  return {
    ...match,
    id: game.id,
    pick,
    line: resolvePicksLine(game.line, match.line, false),
    locked: game.locked === true && Boolean(pick),
    units: game.units || match.units,
  };
};

export const defaultPicksDraft = (now = new Date()): PicksDraft => {
  const date = nbaTodayIso(now);
  return {
    brand: DEFAULT_BRAND,
    title: picksDefaultTitle(date),
    date,
    dateLine: picksDateLine(date),
    games: [],
    showBa: false,
    showTotal: false,
    showMoneyline: false,
    showUnits: false,
    showJuice: false,
    showConfidence: false,
    resultMode: "ats",
    plateOpacity: DEFAULT_PICKS_PLATE_OPACITY,
  };
};

export const isPicksDraft = (value: unknown): value is PicksDraft =>
  Boolean(
    value &&
      typeof value === "object" &&
      typeof (value as PicksDraft).brand === "string" &&
      typeof (value as PicksDraft).title === "string" &&
      Array.isArray((value as PicksDraft).games),
  );

const isPicksSide = (value: unknown): value is PicksSide =>
  value === "away" || value === "home";

const normalizeGame = (value: unknown): PicksGame | null => {
  const row = rec(value);
  if (!row) {
    return null;
  }
  const awayId = resolvePicksTeam(textOf(row.awayId));
  const homeId = resolvePicksTeam(textOf(row.homeId));
  const line = finiteNumber(row.line);
  return {
    id: textOf(row.id) || newPicksRowId(),
    eventId: textOf(row.eventId),
    awayId,
    homeId,
    line: row.line == null || row.line === "" ? null : line,
    pick: isPicksSide(row.pick) ? row.pick : null,
    lineEdited: row.lineEdited === true,
    teamsEdited: row.teamsEdited === true,
    custom: row.custom === true || !textOf(row.eventId),
    tip: textOf(row.tip),
    awayRecord: textOf(row.awayRecord),
    homeRecord: textOf(row.homeRecord),
    awayLast10: textOf(row.awayLast10),
    homeLast10: textOf(row.homeLast10),
    total: row.total == null || row.total === "" ? null : finiteNumber(row.total),
    awayMl: parseAmericanOdds(row.awayMl),
    homeMl: parseAmericanOdds(row.homeMl),
    awayJuice: parseAmericanOdds(row.awayJuice),
    homeJuice: parseAmericanOdds(row.homeJuice),
    tv: textOf(row.tv),
    units: textOf(row.units) || "1u",
    locked: row.locked === true,
    startMs: finiteNumber(row.startMs) ?? 0,
    awayScore:
      row.awayScore == null || row.awayScore === ""
        ? null
        : finiteNumber(row.awayScore),
    homeScore:
      row.homeScore == null || row.homeScore === ""
        ? null
        : finiteNumber(row.homeScore),
    final: row.final === true,
    notes: textOf(row.notes).slice(0, 48),
    confidence:
      row.confidence === 1 || row.confidence === 2 || row.confidence === 3
        ? row.confidence
        : undefined,
    gradeManual: isPicksGrade(row.gradeManual) ? row.gradeManual : null,
  };
};

export const normalizePicksDraft = (
  draft: PicksDraft,
  now = new Date(),
): PicksDraft => {
  const empty = defaultPicksDraft(now);
  const date = isoDateOnly(draft.date) || empty.date;
  const games = Array.isArray(draft.games)
    ? draft.games.map(normalizeGame).filter((row): row is PicksGame => Boolean(row))
    : [];
  return {
    ...empty,
    ...draft,
    date,
    title: isAutoPicksTitle(draft.title)
      ? picksDefaultTitle(date)
      : draft.title || picksDefaultTitle(date),
    dateLine:
      (draft.dateLine ?? "").trim() || picksDateLine(date),
    games,
    showBa: draft.showBa === true,
    showTotal: draft.showTotal === true,
    showMoneyline: draft.showMoneyline === true,
    showUnits: draft.showUnits === true,
    showJuice: draft.showJuice === true,
    showConfidence: draft.showConfidence === true,
    resultMode: draft.resultMode === "su" ? "su" : "ats",
    plateOpacity: clampPicksPlateOpacity(
      draft.plateOpacity ?? DEFAULT_PICKS_PLATE_OPACITY,
    ),
  };
};

export const picksBoardBottom = (showRecord = false, showDaily = false) => {
  if (!showRecord) {
    return PICKS_LIST_BOTTOM;
  }
  const daily = showDaily ? PICKS_DAILY_H + PICKS_DAILY_GAP : 0;
  return PICKS_RECORD_GAP + daily + PICKS_RECORD_PLATE_H + PICKS_RECORD_PAD;
};

export const picksFillLayout = (
  count: number,
  boardH = GRAPHIC_HEIGHT,
  groupCount = 0,
  lineCount = 1,
  showRecord = false,
  showDaily = false,
) => {
  const games = Math.max(0, count);
  const rows = Math.max(1, games);
  const groups = Math.max(0, groupCount);
  const labels = groups > 1 ? groups * PICKS_GROUP_H : 0;
  const listTop = picksListTop(lineCount);
  const listBottom = picksBoardBottom(showRecord, showDaily);
  const listH = boardH - listTop - listBottom;
  const usable = Math.max(48, listH - labels);
  const gap = games <= 1 ? 0 : Math.min(6, usable * 0.006);
  const rowH = (usable - gap * Math.max(0, rows - 1)) / rows;
  const clamp = (min: number, max: number, value: number) =>
    Math.round(Math.min(max, Math.max(min, value)));
  return {
    listTop,
    listBottom,
    listH,
    rows,
    rowH,
    gap,
    groupH: groups > 1 ? PICKS_GROUP_H : 0,
    logo: clamp(48, 96, rowH * 0.82),
    line: clamp(16, 36, rowH * 0.28),
    name: clamp(11, 18, rowH * 0.16),
    meta: clamp(9, 13, rowH * 0.12),
    check: clamp(16, 28, rowH * 0.26),
  };
};

export const picksScoreboardUrl = (iso: string) =>
  PICKS_SCOREBOARD_URL(isoDateOnly(iso) || iso);
