export type ComposerMode =
  | "standings"
  | "tier"
  | "every-team"
  | "player-of-the-day"
  | "potd-leaderboard"
  | "team-of-the-week"
  | "team-of-the-week-plus"
  | "ranked-lineups"
  | "lineup"
  | "pyramid"
  | "headline"
  | "compare"
  | "quote"
  | "play-in"
  | "stat-card"
  | "stat-card-cover"
  | "mock-trade"
  | "plot"
  | "injury"
  | "schedule"
  | "shot-chart"
  | "picks"
  | "takeaways-cover"
  | "takeaways-card"
  | "leader-bars"
  | "leader-split"
  | "split-board"
  | "6moy-odds"
  | "mvp-race"
  | "poster-news"
  | "dual-ranks"
  | "quad"
  | "scratch"
  | "lineup-compare";

const TIER_PATHS = new Set(["/tier-list", "/tiers", "/tierlist"]);
const TIER_QUERY = new Set(["tier", "tiers", "tier-list", "tierlist"]);
const EVERY_TEAM_PATHS = new Set([
  "/every-team",
  "/everyteam",
  "/by-team",
  "/byteam",
]);
const EVERY_TEAM_QUERY = new Set([
  "every-team",
  "everyteam",
  "by-team",
  "byteam",
]);
const PLAYER_OF_THE_DAY_PATHS = new Set([
  "/player-of-the-day",
  "/potd",
  "/player-of-day",
]);
const PLAYER_OF_THE_DAY_QUERY = new Set([
  "player-of-the-day",
  "potd",
  "player-of-day",
]);
const POTD_LEADERBOARD_PATHS = new Set([
  "/potd-leaderboard",
  "/leaderboard",
  "/potd-lb",
]);
const POTD_LEADERBOARD_QUERY = new Set([
  "potd-leaderboard",
  "leaderboard",
  "potd-lb",
]);
const TEAM_OF_THE_WEEK_PATHS = new Set([
  "/team-of-the-week",
  "/totw",
  "/team-of-week",
]);
const TEAM_OF_THE_WEEK_QUERY = new Set([
  "team-of-the-week",
  "totw",
  "team-of-week",
]);
const TEAM_OF_THE_WEEK_PLUS_PATHS = new Set([
  "/team-of-the-week-plus",
  "/totw-plus",
  "/team-of-week-plus",
]);
const TEAM_OF_THE_WEEK_PLUS_QUERY = new Set([
  "team-of-the-week-plus",
  "totw-plus",
  "team-of-week-plus",
]);
const RANKED_LINEUPS_PATHS = new Set([
  "/ranked-lineups",
  "/ranked-lineup",
  "/lineups",
]);
const RANKED_LINEUPS_QUERY = new Set([
  "ranked-lineups",
  "ranked-lineup",
  "lineups",
]);
const LINEUP_PATHS = new Set(["/lineup", "/starting-lineup"]);
const LINEUP_QUERY = new Set(["lineup", "starting-lineup"]);
const LINEUP_COMPARE_PATHS = new Set([
  "/lineup-compare",
  "/starting-five",
  "/starting-fives",
  "/all-time-five",
]);
const LINEUP_COMPARE_QUERY = new Set([
  "lineup-compare",
  "starting-five",
  "starting-fives",
  "all-time-five",
]);
const PYRAMID_PATHS = new Set(["/pyramid", "/coy-pyramid"]);
const PYRAMID_QUERY = new Set(["pyramid", "coy-pyramid"]);
const HEADLINE_PATHS = new Set(["/headline", "/hot-take", "/hottake"]);
const HEADLINE_QUERY = new Set(["headline", "hot-take", "hottake"]);
const COMPARE_PATHS = new Set(["/compare", "/comparison", "/split"]);
const COMPARE_QUERY = new Set(["compare", "comparison", "split"]);
const QUOTE_PATHS = new Set(["/quote", "/pull-quote"]);
const QUOTE_QUERY = new Set(["quote", "pull-quote"]);
const PLAY_IN_PATHS = new Set(["/play-in", "/playin", "/mini-bracket"]);
const PLAY_IN_QUERY = new Set(["play-in", "playin", "mini-bracket"]);
const STAT_CARD_PATHS = new Set(["/stat-card", "/statcard", "/player-card"]);
const STAT_CARD_QUERY = new Set(["stat-card", "statcard", "player-card"]);
const STAT_CARD_COVER_PATHS = new Set([
  "/stat-card-cover",
  "/stat-cover",
  "/cover",
]);
const STAT_CARD_COVER_QUERY = new Set([
  "stat-card-cover",
  "stat-cover",
  "cover",
]);
const MOCK_TRADE_PATHS = new Set([
  "/mock-trade",
  "/mocktrade",
  "/trade-machine",
]);
const MOCK_TRADE_QUERY = new Set([
  "mock-trade",
  "mocktrade",
  "trade-machine",
]);
const PLOT_PATHS = new Set(["/plot", "/scatter", "/xy"]);
const PLOT_QUERY = new Set(["plot", "scatter", "xy"]);
const INJURY_PATHS = new Set(["/injury", "/injuries", "/injury-report"]);
const INJURY_QUERY = new Set(["injury", "injuries", "injury-report"]);
const SCHEDULE_PATHS = new Set(["/schedule", "/schedule-poster", "/this-week"]);
const SCHEDULE_QUERY = new Set(["schedule", "schedule-poster", "this-week"]);
const SHOT_CHART_PATHS = new Set(["/shot-chart", "/shotchart", "/shots", "/shot"]);
const SHOT_CHART_QUERY = new Set(["shot-chart", "shotchart", "shots", "shot"]);
const PICKS_PATHS = new Set(["/picks", "/locks", "/spreads"]);
const PICKS_QUERY = new Set(["picks", "locks", "spread", "spreads"]);
const TAKEAWAYS_COVER_PATHS = new Set([
  "/takeaways",
  "/nba-takeaways",
  "/takeaways-cover",
  "/takeaway",
]);
const TAKEAWAYS_COVER_QUERY = new Set([
  "takeaways",
  "nba-takeaways",
  "takeaways-cover",
  "takeaway",
]);
const TAKEAWAYS_CARD_PATHS = new Set([
  "/takeaways-card",
  "/takeaways-cards",
]);
const TAKEAWAYS_CARD_QUERY = new Set([
  "takeaways-card",
  "takeaways-cards",
]);
const LEADER_BARS_PATHS = new Set(["/leader-bars", "/bars"]);
const LEADER_BARS_QUERY = new Set(["leader-bars", "bars"]);
const LEADER_SPLIT_PATHS = new Set(["/leader-split", "/leaders"]);
const LEADER_SPLIT_QUERY = new Set(["leader-split", "leaders"]);
const SPLIT_BOARD_PATHS = new Set([
  "/split-board",
  "/finishers",
  "/rim-finishers",
]);
const SPLIT_BOARD_QUERY = new Set([
  "split-board",
  "finishers",
  "rim-finishers",
]);
const SIXTH_MAN_ODDS_PATHS = new Set([
  "/6moy-odds",
  "/sixth-man-odds",
  "/6moy",
  "/smoy",
]);
const SIXTH_MAN_ODDS_QUERY = new Set([
  "6moy-odds",
  "sixth-man-odds",
  "6moy",
  "smoy",
]);
const MVP_RACE_PATHS = new Set([
  "/mvp-race",
  "/race-to-mvp",
  "/mvp-ladder",
]);
const MVP_RACE_QUERY = new Set(["mvp-race", "race-to-mvp", "mvp-ladder"]);
const POSTER_NEWS_PATHS = new Set([
  "/poster-news",
  "/poster",
  "/breaking-poster",
]);
const POSTER_NEWS_QUERY = new Set([
  "poster-news",
  "poster",
  "breaking-poster",
]);
const DUAL_RANKS_PATHS = new Set(["/dual-ranks", "/dual-rank"]);
const DUAL_RANKS_QUERY = new Set(["dual-ranks", "dual-rank"]);
const QUAD_PATHS = new Set(["/quad", "/2x2", "/four-pack"]);
const QUAD_QUERY = new Set(["quad", "2x2", "four-pack", "fourpack"]);
const SCRATCH_PATHS = new Set([
  "/scratch",
  "/from-scratch",
  "/custom-grid",
  "/grid",
]);
const SCRATCH_QUERY = new Set([
  "scratch",
  "from-scratch",
  "custom-grid",
  "grid",
]);

const normalizePath = (pathname: string) => pathname.replace(/\/+$/, "") || "/";

export const isTierListPath = (pathname: string) =>
  TIER_PATHS.has(normalizePath(pathname));

export const isEveryTeamPath = (pathname: string) =>
  EVERY_TEAM_PATHS.has(normalizePath(pathname));

export const isPlayerOfTheDayPath = (pathname: string) =>
  PLAYER_OF_THE_DAY_PATHS.has(normalizePath(pathname));

export const isTierListQuery = (search: string) => {
  try {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search,
    );
    const token = params.get("composer")?.trim().toLowerCase() ?? "";
    return TIER_QUERY.has(token);
  } catch {
    return false;
  }
};

export const isEveryTeamQuery = (search: string) => {
  try {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search,
    );
    const token = params.get("composer")?.trim().toLowerCase() ?? "";
    return EVERY_TEAM_QUERY.has(token);
  } catch {
    return false;
  }
};

export const isPotdLeaderboardPath = (pathname: string) =>
  POTD_LEADERBOARD_PATHS.has(normalizePath(pathname));

export const isPlayerOfTheDayQuery = (search: string) => {
  try {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search,
    );
    const token = params.get("composer")?.trim().toLowerCase() ?? "";
    return PLAYER_OF_THE_DAY_QUERY.has(token);
  } catch {
    return false;
  }
};

export const isPotdLeaderboardQuery = (search: string) => {
  try {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search,
    );
    const token = params.get("composer")?.trim().toLowerCase() ?? "";
    return POTD_LEADERBOARD_QUERY.has(token);
  } catch {
    return false;
  }
};

export const isTeamOfTheWeekPath = (pathname: string) =>
  TEAM_OF_THE_WEEK_PATHS.has(normalizePath(pathname));

export const isTeamOfTheWeekQuery = (search: string) => {
  try {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search,
    );
    const token = params.get("composer")?.trim().toLowerCase() ?? "";
    return TEAM_OF_THE_WEEK_QUERY.has(token);
  } catch {
    return false;
  }
};

export const isTeamOfTheWeekPlusPath = (pathname: string) =>
  TEAM_OF_THE_WEEK_PLUS_PATHS.has(normalizePath(pathname));

export const isTeamOfTheWeekPlusQuery = (search: string) => {
  try {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search,
    );
    const token = params.get("composer")?.trim().toLowerCase() ?? "";
    return TEAM_OF_THE_WEEK_PLUS_QUERY.has(token);
  } catch {
    return false;
  }
};

export const isRankedLineupsPath = (pathname: string) =>
  RANKED_LINEUPS_PATHS.has(normalizePath(pathname));

export const isRankedLineupsQuery = (search: string) => {
  try {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search,
    );
    const token = params.get("composer")?.trim().toLowerCase() ?? "";
    return RANKED_LINEUPS_QUERY.has(token);
  } catch {
    return false;
  }
};

export const isPyramidPath = (pathname: string) =>
  PYRAMID_PATHS.has(normalizePath(pathname));

export const isPyramidQuery = (search: string) => {
  try {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search,
    );
    const token = params.get("composer")?.trim().toLowerCase() ?? "";
    return PYRAMID_QUERY.has(token);
  } catch {
    return false;
  }
};

export const isHeadlinePath = (pathname: string) =>
  HEADLINE_PATHS.has(normalizePath(pathname));

export const isHeadlineQuery = (search: string) => {
  try {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search,
    );
    const token = params.get("composer")?.trim().toLowerCase() ?? "";
    return HEADLINE_QUERY.has(token);
  } catch {
    return false;
  }
};

const queryToken = (search: string) => {
  try {
    const params = new URLSearchParams(
      search.startsWith("?") ? search.slice(1) : search,
    );
    return params.get("composer")?.trim().toLowerCase() ?? "";
  } catch {
    return "";
  }
};

export const isLineupPath = (pathname: string) =>
  LINEUP_PATHS.has(normalizePath(pathname));

export const isLineupQuery = (search: string) => LINEUP_QUERY.has(queryToken(search));

export const isLineupComparePath = (pathname: string) =>
  LINEUP_COMPARE_PATHS.has(normalizePath(pathname));

export const isLineupCompareQuery = (search: string) =>
  LINEUP_COMPARE_QUERY.has(queryToken(search));

export const isComparePath = (pathname: string) =>
  COMPARE_PATHS.has(normalizePath(pathname));

export const isCompareQuery = (search: string) =>
  COMPARE_QUERY.has(queryToken(search));

export const isQuotePath = (pathname: string) =>
  QUOTE_PATHS.has(normalizePath(pathname));

export const isQuoteQuery = (search: string) => QUOTE_QUERY.has(queryToken(search));

export const isPlayInPath = (pathname: string) =>
  PLAY_IN_PATHS.has(normalizePath(pathname));

export const isPlayInQuery = (search: string) =>
  PLAY_IN_QUERY.has(queryToken(search));

export const isStatCardPath = (pathname: string) =>
  STAT_CARD_PATHS.has(normalizePath(pathname));

export const isStatCardQuery = (search: string) =>
  STAT_CARD_QUERY.has(queryToken(search));

export const isStatCardCoverPath = (pathname: string) =>
  STAT_CARD_COVER_PATHS.has(normalizePath(pathname));

export const isStatCardCoverQuery = (search: string) =>
  STAT_CARD_COVER_QUERY.has(queryToken(search));

export const isMockTradePath = (pathname: string) =>
  MOCK_TRADE_PATHS.has(normalizePath(pathname));

export const isPlotPath = (pathname: string) =>
  PLOT_PATHS.has(normalizePath(pathname));

export const isPlotQuery = (search: string) =>
  PLOT_QUERY.has(queryToken(search));

export const isInjuryPath = (pathname: string) =>
  INJURY_PATHS.has(normalizePath(pathname));

export const isInjuryQuery = (search: string) =>
  INJURY_QUERY.has(queryToken(search));

export const isSchedulePath = (pathname: string) =>
  SCHEDULE_PATHS.has(normalizePath(pathname));

export const isScheduleQuery = (search: string) =>
  SCHEDULE_QUERY.has(queryToken(search));

export const isShotChartPath = (pathname: string) =>
  SHOT_CHART_PATHS.has(normalizePath(pathname));

export const isShotChartQuery = (search: string) =>
  SHOT_CHART_QUERY.has(queryToken(search));

export const isPicksPath = (pathname: string) =>
  PICKS_PATHS.has(normalizePath(pathname));

export const isPicksQuery = (search: string) =>
  PICKS_QUERY.has(queryToken(search));

export const isTakeawaysCoverPath = (pathname: string) =>
  TAKEAWAYS_COVER_PATHS.has(normalizePath(pathname));

export const isTakeawaysCoverQuery = (search: string) =>
  TAKEAWAYS_COVER_QUERY.has(queryToken(search));

export const isTakeawaysCardPath = (pathname: string) =>
  TAKEAWAYS_CARD_PATHS.has(normalizePath(pathname));

export const isTakeawaysCardQuery = (search: string) =>
  TAKEAWAYS_CARD_QUERY.has(queryToken(search));

export const isLeaderBarsPath = (pathname: string) =>
  LEADER_BARS_PATHS.has(normalizePath(pathname));

export const isLeaderBarsQuery = (search: string) =>
  LEADER_BARS_QUERY.has(queryToken(search));

export const isLeaderSplitPath = (pathname: string) =>
  LEADER_SPLIT_PATHS.has(normalizePath(pathname));

export const isLeaderSplitQuery = (search: string) =>
  LEADER_SPLIT_QUERY.has(queryToken(search));

export const isSplitBoardPath = (pathname: string) =>
  SPLIT_BOARD_PATHS.has(normalizePath(pathname));

export const isSixthManOddsPath = (pathname: string) =>
  SIXTH_MAN_ODDS_PATHS.has(normalizePath(pathname));

export const isSixthManOddsQuery = (search: string) =>
  SIXTH_MAN_ODDS_QUERY.has(queryToken(search));

export const isMvpRacePath = (pathname: string) =>
  MVP_RACE_PATHS.has(normalizePath(pathname));

export const isMvpRaceQuery = (search: string) =>
  MVP_RACE_QUERY.has(queryToken(search));

export const isSplitBoardQuery = (search: string) =>
  SPLIT_BOARD_QUERY.has(queryToken(search));

export const isPosterNewsPath = (pathname: string) =>
  POSTER_NEWS_PATHS.has(normalizePath(pathname));

export const isPosterNewsQuery = (search: string) =>
  POSTER_NEWS_QUERY.has(queryToken(search));

export const isDualRanksPath = (pathname: string) =>
  DUAL_RANKS_PATHS.has(normalizePath(pathname));

export const isDualRanksQuery = (search: string) =>
  DUAL_RANKS_QUERY.has(queryToken(search));

export const isQuadPath = (pathname: string) =>
  QUAD_PATHS.has(normalizePath(pathname));

export const isQuadQuery = (search: string) => QUAD_QUERY.has(queryToken(search));

export const isScratchPath = (pathname: string) =>
  SCRATCH_PATHS.has(normalizePath(pathname));

export const isScratchQuery = (search: string) =>
  SCRATCH_QUERY.has(queryToken(search));

export const isMockTradeQuery = (search: string) =>
  MOCK_TRADE_QUERY.has(queryToken(search));

export const readComposerMode = (
  search = typeof window !== "undefined" ? window.location.search : "",
  pathname = typeof window !== "undefined" ? window.location.pathname : "/",
): ComposerMode => {
  if (isTakeawaysCardPath(pathname)) {
    return "takeaways-card";
  }
  if (isTakeawaysCoverPath(pathname)) {
    return "takeaways-cover";
  }
  if (isLeaderBarsPath(pathname)) {
    return "leader-bars";
  }
  if (isLeaderSplitPath(pathname)) {
    return "leader-split";
  }
  if (isSplitBoardPath(pathname)) {
    return "split-board";
  }
  if (isLineupComparePath(pathname)) {
    return "lineup-compare";
  }
  if (isSixthManOddsPath(pathname)) {
    return "6moy-odds";
  }
  if (isMvpRacePath(pathname)) {
    return "mvp-race";
  }
  if (isPosterNewsPath(pathname)) {
    return "poster-news";
  }
  if (isDualRanksPath(pathname)) {
    return "dual-ranks";
  }
  if (isQuadPath(pathname)) {
    return "quad";
  }
  if (isScratchPath(pathname)) {
    return "scratch";
  }
  if (isPicksPath(pathname)) {
    return "picks";
  }
  if (isShotChartPath(pathname)) {
    return "shot-chart";
  }
  if (isSchedulePath(pathname)) {
    return "schedule";
  }
  if (isInjuryPath(pathname)) {
    return "injury";
  }
  if (isPlotPath(pathname)) {
    return "plot";
  }
  if (isMockTradePath(pathname)) {
    return "mock-trade";
  }
  if (isHeadlinePath(pathname)) {
    return "headline";
  }
  if (isPyramidPath(pathname)) {
    return "pyramid";
  }
  if (isComparePath(pathname)) {
    return "compare";
  }
  if (isQuotePath(pathname)) {
    return "quote";
  }
  if (isPlayInPath(pathname)) {
    return "play-in";
  }
  if (isStatCardCoverPath(pathname)) {
    return "stat-card-cover";
  }
  if (isStatCardPath(pathname)) {
    return "stat-card";
  }
  if (isLineupPath(pathname)) {
    return "lineup";
  }
  if (isRankedLineupsPath(pathname)) {
    return "ranked-lineups";
  }
  if (isTeamOfTheWeekPlusPath(pathname)) {
    return "team-of-the-week-plus";
  }
  if (isTeamOfTheWeekPath(pathname)) {
    return "team-of-the-week";
  }
  if (isPotdLeaderboardPath(pathname)) {
    return "potd-leaderboard";
  }
  if (isPlayerOfTheDayPath(pathname)) {
    return "player-of-the-day";
  }
  if (isEveryTeamPath(pathname)) {
    return "every-team";
  }
  if (isTierListPath(pathname)) {
    return "tier";
  }
  if (isTakeawaysCardQuery(search)) {
    return "takeaways-card";
  }
  if (isTakeawaysCoverQuery(search)) {
    return "takeaways-cover";
  }
  if (isLeaderBarsQuery(search)) {
    return "leader-bars";
  }
  if (isLeaderSplitQuery(search)) {
    return "leader-split";
  }
  if (isSplitBoardQuery(search)) {
    return "split-board";
  }
  if (isLineupCompareQuery(search)) {
    return "lineup-compare";
  }
  if (isSixthManOddsQuery(search)) {
    return "6moy-odds";
  }
  if (isMvpRaceQuery(search)) {
    return "mvp-race";
  }
  if (isPosterNewsQuery(search)) {
    return "poster-news";
  }
  if (isDualRanksQuery(search)) {
    return "dual-ranks";
  }
  if (isQuadQuery(search)) {
    return "quad";
  }
  if (isScratchQuery(search)) {
    return "scratch";
  }
  if (isPicksQuery(search)) {
    return "picks";
  }
  if (isShotChartQuery(search)) {
    return "shot-chart";
  }
  if (isScheduleQuery(search)) {
    return "schedule";
  }
  if (isInjuryQuery(search)) {
    return "injury";
  }
  if (isPlotQuery(search)) {
    return "plot";
  }
  if (isMockTradeQuery(search)) {
    return "mock-trade";
  }
  if (isHeadlineQuery(search)) {
    return "headline";
  }
  if (isPyramidQuery(search)) {
    return "pyramid";
  }
  if (isCompareQuery(search)) {
    return "compare";
  }
  if (isQuoteQuery(search)) {
    return "quote";
  }
  if (isPlayInQuery(search)) {
    return "play-in";
  }
  if (isStatCardCoverQuery(search)) {
    return "stat-card-cover";
  }
  if (isStatCardQuery(search)) {
    return "stat-card";
  }
  if (isLineupQuery(search)) {
    return "lineup";
  }
  if (isRankedLineupsQuery(search)) {
    return "ranked-lineups";
  }
  if (isTeamOfTheWeekPlusQuery(search)) {
    return "team-of-the-week-plus";
  }
  if (isTeamOfTheWeekQuery(search)) {
    return "team-of-the-week";
  }
  if (isPotdLeaderboardQuery(search)) {
    return "potd-leaderboard";
  }
  if (isPlayerOfTheDayQuery(search)) {
    return "player-of-the-day";
  }
  if (isEveryTeamQuery(search)) {
    return "every-team";
  }
  if (isTierListQuery(search)) {
    return "tier";
  }
  return "standings";
};

export const composerHref = (mode: ComposerMode) => {
  if (mode === "tier") {
    return "/tier-list";
  }
  if (mode === "every-team") {
    return "/every-team";
  }
  if (mode === "player-of-the-day") {
    return "/player-of-the-day";
  }
  if (mode === "potd-leaderboard") {
    return "/potd-leaderboard";
  }
  if (mode === "team-of-the-week") {
    return "/team-of-the-week";
  }
  if (mode === "team-of-the-week-plus") {
    return "/team-of-the-week-plus";
  }
  if (mode === "ranked-lineups") {
    return "/ranked-lineups";
  }
  if (mode === "lineup") {
    return "/lineup";
  }
  if (mode === "lineup-compare") {
    return "/lineup-compare";
  }
  if (mode === "pyramid") {
    return "/pyramid";
  }
  if (mode === "plot") {
    return "/plot";
  }
  if (mode === "injury") {
    return "/injury";
  }
  if (mode === "schedule") {
    return "/schedule";
  }
  if (mode === "shot-chart") {
    return "/shot-chart";
  }
  if (mode === "picks") {
    return "/picks";
  }
  if (mode === "takeaways-cover") {
    return "/takeaways";
  }
  if (mode === "takeaways-card") {
    return "/takeaways-card";
  }
  if (mode === "leader-bars") {
    return "/leader-bars";
  }
  if (mode === "leader-split") {
    return "/leader-split";
  }
  if (mode === "split-board") {
    return "/split-board";
  }
  if (mode === "6moy-odds") {
    return "/6moy-odds";
  }
  if (mode === "mvp-race") {
    return "/mvp-race";
  }
  if (mode === "poster-news") {
    return "/poster-news";
  }
  if (mode === "dual-ranks") {
    return "/dual-ranks";
  }
  if (mode === "quad") {
    return "/quad";
  }
  if (mode === "scratch") {
    return "/from-scratch";
  }
  if (mode === "mock-trade") {
    return "/mock-trade";
  }
  if (mode === "headline") {
    return "/headline";
  }
  if (mode === "compare") {
    return "/compare";
  }
  if (mode === "quote") {
    return "/quote";
  }
  if (mode === "play-in") {
    return "/play-in";
  }
  if (mode === "stat-card-cover") {
    return "/stat-card-cover";
  }
  if (mode === "stat-card") {
    return "/stat-card";
  }
  return "/";
};

/** Cover swipe / Fill names hop — same history path as the chip row. */
export const hopComposerMode = (mode: ComposerMode) => {
  if (typeof window === "undefined") {
    return;
  }
  const href = composerHref(mode);
  if (`${window.location.pathname}${window.location.search}` !== href) {
    window.history.pushState({}, "", href);
  }
  window.dispatchEvent(new PopStateEvent("popstate"));
};
