// @ts-nocheck
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sheet = readFileSync(
  join(root, "standingsComposer/standingsComposer.css"),
  "utf8",
);
const photo = readFileSync(
  join(root, "instagramComposer/photoGrade.css"),
  "utf8",
);
const toolbar = readFileSync(
  join(root, "instagramComposer/ComposerToolbar.tsx"),
  "utf8",
);
const board = readFileSync(
  join(root, "instagramComposer/ComposerBoard.tsx"),
  "utf8",
);
const titleField = readFileSync(
  join(root, "instagramComposer/ComposerTitleField.tsx"),
  "utf8",
);
const statCardCss = readFileSync(
  join(root, "statCardComposer/statCardComposer.css"),
  "utf8",
);
const statCardCanvas = readFileSync(
  join(root, "statCardComposer/renderStatCardCanvas.ts"),
  "utf8",
);
const coverCss = readFileSync(
  join(root, "statCardCoverComposer/statCardCoverComposer.css"),
  "utf8",
);
const statCardApp = readFileSync(
  join(root, "statCardComposer/StatCardComposerApp.tsx"),
  "utf8",
);
const coverApp = readFileSync(
  join(root, "statCardCoverComposer/StatCardCoverComposerApp.tsx"),
  "utf8",
);
const quoteApp = readFileSync(
  join(root, "quoteComposer/QuoteComposerApp.tsx"),
  "utf8",
);
const quoteGraphic = readFileSync(
  join(root, "quoteComposer/QuoteGraphic.tsx"),
  "utf8",
);
const quoteCss = readFileSync(
  join(root, "quoteComposer/quoteComposer.css"),
  "utf8",
);
const headlineApp = readFileSync(
  join(root, "headlineComposer/HeadlineComposerApp.tsx"),
  "utf8",
);
const headlineCss = readFileSync(
  join(root, "headlineComposer/headlineComposer.css"),
  "utf8",
);
const headlineGraphic = readFileSync(
  join(root, "headlineComposer/HeadlineGraphic.tsx"),
  "utf8",
);
const lastGame = readFileSync(
  join(root, "playerOfTheDayComposer/lastGame.ts"),
  "utf8",
);
const totwPlusApp = readFileSync(
  join(root, "teamOfTheWeekPlusComposer/TeamOfTheWeekPlusComposerApp.tsx"),
  "utf8",
);
const totwPlusState = readFileSync(
  join(root, "teamOfTheWeekPlusComposer/teamOfTheWeekPlusState.ts"),
  "utf8",
);
const coverCanvas = readFileSync(
  join(root, "statCardCoverComposer/renderStatCardCoverCanvas.ts"),
  "utf8",
);
const coverState = readFileSync(
  join(root, "statCardCoverComposer/statCardCoverState.ts"),
  "utf8",
);
const coverLayout = readFileSync(
  join(root, "statCardCoverComposer/statCardCoverLayout.ts"),
  "utf8",
);
const browserStorage = readFileSync(
  join(root, "lib/browserStorage.ts"),
  "utf8",
);
const composerLibrary = readFileSync(
  join(root, "instagramComposer/composerLibrary.ts"),
  "utf8",
);
const composerSaves = readFileSync(
  join(root, "instagramComposer/ComposerSaves.tsx"),
  "utf8",
);
const indexHtml = readFileSync(join(root, "../index.html"), "utf8");

describe("composer chrome", () => {
  it("lets the player list shrink and scroll inside the picker sheet", () => {
    expect(sheet).toContain(".sc-picker__grid");
    expect(sheet).toMatch(/\.sc-picker__grid[\s\S]*?min-height:\s*0/);
    expect(sheet).toMatch(/\.sc-picker__grid[\s\S]*?flex:\s*1 1 0/);
    expect(sheet).toMatch(/\.sc-picker[\s\S]*?height:\s*min\(78dvh/);
    expect(sheet).toContain("height: 100dvh");
    expect(sheet).toContain(".sc-picker__filters-toggle");
    expect(sheet).toContain("font-size: 16px");
    expect(sheet).toContain("min-height: 72px");
    expect(sheet).toContain("min-height: 44px");
    expect(sheet).toContain("max-height: min(48dvh, 520px)");
    expect(sheet).not.toContain("max-height: min(30dvh, 240px)");
    expect(sheet).toContain(".sc-picker__suggested");
    expect(sheet).toContain(".sc-picker__grid--suggested");
    expect(sheet).toMatch(
      /\.sc-picker__grid--suggested[\s\S]*?overflow:\s*auto/,
    );
    expect(sheet).toMatch(
      /\.sc-picker__grid--suggested[\s\S]*?min-height:\s*0/,
    );
    expect(sheet).toMatch(
      /\.sc-picker__grid--suggested[\s\S]*?flex:\s*0 0 auto/,
    );
    expect(sheet).toMatch(
      /\.sc-picker__suggested[\s\S]*?overflow:\s*hidden/,
    );
    expect(sheet).toMatch(
      /\.sc-picker__suggested \{[\s\S]*?flex:\s*0 1 auto/,
    );
    expect(sheet).not.toMatch(/flex:\s*1 1 52%/);
    expect(sheet).toContain(
      ".sc-picker--players:not(.is-filters-open) .sc-picker__filters-slot",
    );
    expect(sheet).toMatch(
      /@media \(max-width: 900px\)[\s\S]*\.sc-picker \{[\s\S]*?overflow:\s*hidden/,
    );
    expect(sheet).toMatch(
      /@media \(max-width: 900px\)[\s\S]*\.sc-picker__grid--rest \{[\s\S]*?overflow:\s*auto/,
    );
    expect(sheet).toMatch(
      /@media \(max-width: 900px\)[\s\S]*\.sc-picker__grid--rest \{[\s\S]*?min-height:\s*0/,
    );
    expect(sheet).toContain(".sc-team__badge");
    expect(sheet).toContain(".sc-toolbar__scroll");
    expect(sheet).toContain("position: sticky");
    expect(toolbar).toContain("sc-toolbar__body");
    expect(toolbar).toMatch(
      /sc-toolbar__pinned[\s\S]*filters[\s\S]*sc-toolbar__scroll[\s\S]*sc-toolbar__row--actions/,
    );
  });

  it("pins export outside the scrolling HUD and does not hide photo tools in preview", () => {
    expect(sheet).toMatch(/\.sc-toolbar__row--actions[\s\S]*?flex:\s*0 0 auto/);
    expect(sheet).toMatch(/\.sc-toolbar \{[^}]*overflow:\s*visible/);
    expect(sheet).toMatch(
      /\.sc-toolbar__row--actions \{[^}]*position:\s*sticky/,
    );
    expect(sheet).toMatch(
      /@media \(max-width: 900px\)[\s\S]*\.sc-toolbar__row--actions \{[\s\S]*?position:\s*fixed/,
    );
    expect(sheet).not.toMatch(/height:\s*min\(52vh/);
    expect(sheet).toMatch(
      /html:has\(\.sc-root\)[\s\S]{0,180}?overflow-y:\s*auto/,
    );
    expect(sheet).toContain("touch-action: none");
    expect(sheet).toMatch(/\.sc-root \{[^}]*touch-action:\s*pan-y pinch-zoom/);
    expect(sheet).toContain("var(--vvh, 100dvh)");
    expect(indexHtml).toContain("viewport-fit=cover");
    expect(sheet).toMatch(/\.sc-range \{[^}]*overflow:\s*clip/);
    expect(sheet).toContain(".sc-toolbar__body");
    expect(sheet).not.toContain(".sc-stage__board .pod-photo__tools");
    expect(sheet).not.toContain(".sc-stage__board .pod-photo__pick");
    expect(photo).not.toContain(".sc-stage__board .pod-photo__tools");
    expect(headlineCss).toMatch(
      /\.hl-board\.is-exporting \.pod-photo__tools[\s\S]*?display:\s*none/,
    );
    expect(headlineApp).toContain("Export PNG");
    expect(headlineApp).toContain("Export 9:16");
    expect(headlineApp).toContain("Export pack");
    expect(headlineApp).toContain("Fill last night");
    expect(headlineApp).toMatch(/aria-label="Team"/);
  });

  it("keeps filters in one full-width toolbar slot", () => {
    expect(sheet).toContain(".sc-toolbar__row--primary");
    expect(sheet).toContain(".sc-toolbar__row--data");
    expect(sheet).toContain(".sc-toolbar__filters");
    expect(sheet).toMatch(/\.sc-toolbar__row--data[\s\S]*?flex:\s*0 0 auto/);
    expect(sheet).toMatch(/\.sc-toolbar__filters[\s\S]*?flex:\s*0 0 auto/);
    expect(sheet).toContain(".sc-player-filters");
    expect(sheet).toMatch(/\.sc-player-filters[\s\S]*?border:\s*0/);
  });

  it("applies the photo grade to custom photos in preview", () => {
    expect(photo).toContain(".is-grade .pod-photo__img");
    expect(photo).toMatch(/contrast\(/);
    expect(photo).toContain("sc-grade__mix");
    expect(photo).not.toMatch(/\.is-grade\s*\{[^}]*filter:/);
  });

  it("does not shrink or condense Stat card type when Grade is on", () => {
    expect(statCardCss).not.toMatch(
      /\.stc-board\.is-grade \.stc-value[\s\S]*?letter-spacing/,
    );
    expect(statCardCss).not.toMatch(
      /\.stc-board\.is-grade \.stc-label[\s\S]*?letter-spacing/,
    );
    expect(statCardCss).not.toMatch(
      /\.stc-board\.is-grade \.stc-matchup__line/,
    );
    expect(statCardCanvas).not.toMatch(/type\.value \* s \* -0\.02/);
    expect(statCardCanvas).not.toMatch(/type\.label \* s \* 0\.12/);
    expect(statCardCanvas).not.toMatch(
      /photoGrade \? "rgba\(17, 17, 17, 0\.55\)"/,
    );
  });

  it("keeps overlay title carets on the glyphs instead of a scaled parent", () => {
    expect(board).toMatch(/zoom:\s*scale/);
    expect(board).not.toMatch(/transform:\s*`scale\(/);
    expect(titleField).toContain("composer-title-stack__paint");
    expect(sheet).toContain(".composer-title-stack__paint");
    expect(sheet).toMatch(/\.sc-stage__board-inner[\s\S]*?transform:\s*none/);
  });

  it("scrolls the compose page so the whole poster is visible", () => {
    expect(sheet).toMatch(/\.sc-root \{[^}]*overflow-y:\s*visible/);
    expect(sheet).toMatch(/\.sc-root \{[^}]*height:\s*auto/);
    expect(sheet).toMatch(/\.sc-tabs \{[^}]*max-height:\s*none/);
    expect(sheet).toMatch(/\.sc-tabs__pills \{[\s\S]*?flex-wrap:\s*wrap/);
    expect(sheet).toMatch(/\.sc-toolbar \{[^}]*max-height:\s*none/);
    expect(sheet).toMatch(/main\.sc-stage \{[\s\S]*?overflow:\s*visible/);
    expect(sheet).toContain("100dvh * var(--board-w, 1200) / var(--board-h, 1500)");
    expect(sheet).not.toContain("100cqh * var(--board-w, 1200) / var(--board-h, 1500)");
    expect(sheet).toMatch(
      /\.sc-stage__board \{[\s\S]*?height:\s*auto;[\s\S]*?aspect-ratio:/,
    );
    expect(sheet).toMatch(/\.sc-stage__board\.is-zoomed \{[^}]*overflow:\s*visible/);
    expect(sheet).not.toContain("calc((100dvh - 180px) * 0.8)");
    expect(board).toContain("width: width * factor");
    expect(board).toContain("visualViewport");
    expect(board).toContain('data-preview-zoom={previewZoom}');
    expect(board).toContain("data-preview-zoom-bump={bump}");
    expect(board).toContain("PREVIEW_ZOOM_NATURAL_SCALE");
    const previewZoom = readFileSync(
      join(root, "instagramComposer/composerPreviewZoom.ts"),
      "utf8",
    );
    expect(previewZoom).toContain("PREVIEW_ZOOM_NATURAL_SCALE = 0.5");
    expect(previewZoom).toContain("PREVIEW_ZOOM_FIT_WIDTH = 560");
    expect(previewZoom).toContain("PREVIEW_ZOOM_SEVENTY_FIVE_WIDTH = 450");
    expect(previewZoom).toContain("PREVIEW_ZOOM_STEP_PX = 30");
    expect(previewZoom).toContain("PREVIEW_ZOOM_BUMP_DEFAULT = 0");
    expect(previewZoom).toContain("PREVIEW_ZOOM_SEVENTY_FIVE");
    expect(previewZoom).not.toContain("leftoverContainFit");
    expect(previewZoom).not.toContain("PREVIEW_ZOOM_FIT_BUMP");
    expect(previewZoom).not.toContain("PREVIEW_ZOOM_BUMP_STEP = 1.05");
    expect(previewZoom).toContain("wheelScalesPhoto");
    expect(previewZoom).toContain("wheelScalesPost");
    expect(previewZoom).toContain('POST_ZOOM_BOARD_SELECTOR = ".sc-stage__board"');
    expect(previewZoom).not.toContain("LEFTOVER_FIT_MIN_PX");
    expect(previewZoom).not.toContain("Math.min(PREVIEW_ZOOM_NATURAL_SCALE, leftover)");
    expect(board).not.toContain("leftoverContainFit");
    expect(board).not.toContain('maxWidth: "100%"');
    expect(sheet).toMatch(
      /\.sc-stage__frame > \.sc-hint[\s\S]*?position:\s*absolute/,
    );
    expect(sheet).toContain(".sc-field--preset");
    expect(sheet).toMatch(/\.sc-field--preset \{[^}]*max-width:\s*none/);
    expect(sheet).toMatch(
      /html:has\(\.sc-root\)[\s\S]{0,220}?overflow-y:\s*auto/,
    );
    expect(sheet).toMatch(/\.sc-root\.is-preview-zoomed \{[^}]*overflow-y:\s*visible/);
    expect(sheet).toMatch(
      /\.sc-stage__board\.is-zoomed \{[\s\S]*?max-height:\s*none/,
    );
    const hub = readFileSync(
      join(root, "instagramComposer/ComposerHub.tsx"),
      "utf8",
    );
    expect(hub).toContain("is-preview-zoomed");
    expect(hub).toContain("composerPreviewAllowsPageScroll");
    expect(hub).toContain("wheelScalesPost");
    expect(hub).toContain("bumpFromWheelDelta");
    expect(hub).toContain("writeComposerPreviewZoomBump(PREVIEW_ZOOM_BUMP_DEFAULT)");
    expect(hub).toContain("beginComposerHydrateWrites");
    const standings = readFileSync(
      join(root, "standingsComposer/nbaStandings.ts"),
      "utf8",
    );
    const injury = readFileSync(
      join(root, "injuryComposer/injuryState.ts"),
      "utf8",
    );
    expect(standings).toContain("site.web.api.espn.com");
    expect(injury).toContain("site.web.api.espn.com");
  });

  it("keeps Simple HUD composer tabs and 9:16 / 1:1, and adds last-night Fill", () => {
    expect(sheet).toMatch(
      /\.sc-root\.is-hud-simple \.sc-toolbar__row--actions \.sc-hud-full-only \{\s*display:\s*none/,
    );
    const tabsSource = readFileSync(
      join(root, "instagramComposer/ComposerTabs.tsx"),
      "utf8",
    );
    expect(tabsSource).toContain('placeholder="Find a graphic"');
    expect(sheet).toContain("sc-tabs__recents-toggle");
    expect(sheet).toContain(".sc-root.is-hud-simple .sc-toolbar__identity");
    expect(browserStorage).toContain("previous != null");
    expect(statCardApp).toContain("Fill last night");
    expect(quoteApp).toContain("Fill last night");
    const compareApp = readFileSync(
      join(root, "compareComposer/CompareComposerApp.tsx"),
      "utf8",
    );
    const posterApp = readFileSync(
      join(root, "posterNewsComposer/PosterNewsComposerApp.tsx"),
      "utf8",
    );
    const mockApp = readFileSync(
      join(root, "mockTradeComposer/MockTradeComposerApp.tsx"),
      "utf8",
    );
    expect(compareApp).toContain("Fill last night");
    expect(posterApp).toContain("Fill last night");
    expect(mockApp).toContain("Fill last night");
    expect(quoteApp).toContain("commitPick(top.athleteId, false, true)");
    expect(mockApp).toContain("add players yourself");
  });

  it("ships P2 HUD polish: Simple default, F fills, quiet 401s, unclipped titles", () => {
    const hudMode = readFileSync(
      join(root, "instagramComposer/composerHudMode.ts"),
      "utf8",
    );
    const hotkeys = readFileSync(
      join(root, "instagramComposer/composerHotkeys.ts"),
      "utf8",
    );
    const libraryRemote = readFileSync(
      join(root, "lib/composerLibraryRemote.ts"),
      "utf8",
    );
    expect(hudMode).toContain('value === "full" ? "full" : "simple"');
    expect(hotkeys).toContain("Fill East");
    expect(hotkeys).toContain("Fill range");
    expect(hotkeys).toContain("Fill names");
    expect(hotkeys).toContain("Auto-fill 7–10");
    expect(hotkeys).toContain(".disabled");
    expect(libraryRemote).toContain("peekCachedAccountLinked");
    expect(lastGame).toContain("site.web.api.espn.com");
    expect(lastGame).not.toMatch(
      /ESPN_TEAM_SCHEDULE_URL[\s\S]*site\.api\.espn\.com/,
    );
    expect(sheet).toMatch(/\.sc-field--wide \{[^}]*max-width:\s*none/);
    expect(sheet).toContain("text-overflow: clip");
    const tierCss = readFileSync(
      join(root, "tierListComposer/tierListComposer.css"),
      "utf8",
    );
    expect(tierCss).toContain(".tl-cell--ghost");
    expect(tierCss).not.toContain(
      ".tl-row.is-empty .tl-cells {\n  grid-template-columns: none;",
    );
  });

  it("flips the Stat card columns without a CSS scale(-1)", () => {
    expect(statCardCss).toContain(".stc-board.is-stats-left");
    expect(statCardCss).not.toMatch(/scale\(\s*-1\s*\)/);
    expect(statCardCanvas).toContain("statCardFeedRects");
    expect(statCardCanvas).not.toMatch(/scale\(\s*-1\s*\)/);
    expect(statCardApp).toContain("StatCardFlipToggle");
    expect(statCardApp).toContain("nextStatsLeft");
    expect(coverApp).toContain("statsLeftAt");
    expect(coverApp).toContain("persistStatCardStatsLeft");
  });

  it("keeps the pull-quote as a quote when picking a player", () => {
    expect(quoteApp).toContain("setGamePresets(lastGameQuotePresets(game))");
    expect(quoteApp).not.toMatch(/quote:\s*chip/);
    expect(quoteApp).not.toMatch(/isStockQuote\(current\.quote\)/);
    expect(quoteApp).toMatch(/keepQuote !== false/);
    expect(quoteApp).toContain("Last game · tap to insert");
    expect(quoteGraphic).toContain("is-empty");
    expect(quoteGraphic).not.toContain("SOURCE (OPTIONAL)");
    expect(quoteCss).toContain(".qt-source.is-empty:not(:focus)");
  });

  it("wires Headline Fill last night to the player’s last 2026-27 game", () => {
    expect(headlineApp).toContain("gameOnOrBeforeDate");
    expect(headlineApp).toContain("fetchRecentGames");
    expect(headlineApp).toContain("Pick a player first");
    expect(headlineApp).toContain("Fill last night (pick a player first)");
    expect(headlineApp).not.toMatch(/disabled=\{!draft\.teamId\}/);
    expect(headlineApp).not.toMatch(/fetchLastGame\(next\.playerId/);
    expect(lastGame).toContain("gameOnOrBeforeDate");
    expect(lastGame).not.toMatch(
      /sample === "preseason" && !night\.game/,
    );
  });

  it("restyles Headline as a photo | team-panel split with a chevron kicker", () => {
    expect(headlineCss).toContain(".hl-panel");
    expect(headlineCss).toContain(".hl-chevron");
    expect(headlineCss).toContain(".hl-logo");
    expect(headlineCss).toContain(".hl-board.is-plate");
    expect(headlineCss).toContain(".hl-board.is-overlay");
    expect(headlineGraphic).toContain("headlineSplitLayout");
    expect(headlineGraphic).toContain("hl-chevron");
    expect(headlineGraphic).toContain("is-plate");
    expect(headlineApp).toContain("Kicker");
    expect(headlineApp).toContain("Headline template");
    expect(headlineApp).toContain("HEADLINE_BOARD_TEMPLATES");
    expect(headlineApp).toContain("applyHeadlineTemplate");
    expect(headlineApp).not.toContain("aria-label=\"Headline plate color\"");
    expect(headlineApp).not.toContain("aria-label=\"Team watermark\"");
  });

  it("fills TOTW Plus as PG–C plus role-player standouts", () => {
    expect(totwPlusState).toContain("selectPlusStarters");
    expect(totwPlusState).toContain("selectPlusStandouts");
    expect(totwPlusState).toContain("orderPlusLineup");
    expect(totwPlusState).toContain("a C cannot sit in slot 1");
    expect(totwPlusState).toContain("plusLineupGroup");
    expect(totwPlusState).toContain("PLUS_LINEUP_SLOTS");
    expect(totwPlusState).toContain("plusLineupSlotMatches");
    expect(totwPlusState).toContain("Brown SF ≠ G");
    expect(totwPlusState).toContain("Never a forward left of a guard");
    expect(totwPlusState).toContain("totwProductionScore");
    expect(totwPlusState).toContain("totwWeekScore");
    expect(totwPlusState).toContain("totwEfficiencyIndex");
    expect(totwPlusState).toContain("TOTW_MIN_GAMES");
    expect(totwPlusState).toContain("TOTW_TS_REF");
    const nightStandouts = readFileSync(
      join(root, "playerOfTheDayComposer/nightStandouts.ts"),
      "utf8",
    );
    expect(nightStandouts).toContain("export const totwCountingScore");
    expect(nightStandouts).toContain("export const totwEfficiencyIndex");
    expect(totwPlusState).toContain("TOTW_EFF_MAX");
    expect(totwPlusState).toContain("TOTW_EFF_FGA_REF");
    expect(totwPlusState).toContain("TOTW_GROUP_SOFT_MAX");
    expect(totwPlusState).toContain("TOTW_TOV_WEIGHT");
    expect(totwPlusState).toContain("totwAvailabilityIndex");
    expect(totwPlusState).toContain("TOTW_GP_BONUS");
    expect(totwPlusState).toContain("TOTW_GP_EXTRA_CAP");
    expect(totwPlusState).toContain("not a 2G/2F/1C quota");
    expect(totwPlusState).toContain("totwPickerSuggestions");
    expect(totwPlusState).toContain('"PG", "SG", "SF", "PF", "C"');
    expect(totwPlusState).toMatch(/G:\s*2/);
    expect(totwPlusState).toContain("isPlusStar");
    expect(totwPlusState).toContain("isSurpriseNight");
    expect(totwPlusState).toContain("totwStandoutScore");
    expect(totwPlusState).toContain("isCampStandout");
    expect(totwPlusState).toContain("isStandoutCandidate");
    expect(totwPlusState).toContain("STANDOUT_CAMP_PPG");
    expect(totwPlusState).toContain("STANDOUT_CAMP_HAIRCUT");
    expect(totwPlusState).not.toContain("TOTW_USAGE_FLOOR");
    expect(totwPlusState).not.toContain("isTotwRegular");
    expect(totwPlusApp).toContain("ComposerDateRange");
    expect(totwPlusApp).toContain("fetchRangeProduction");
    expect(totwPlusApp).toContain("totwPickerSuggestions");
    expect(totwPlusApp).toContain("positionless: true");
    expect(totwPlusApp).toContain("Anyone can go in this slot");
    expect(totwPlusApp).toContain('heading="Pick a player"');
    expect(totwPlusApp).not.toContain("Pick ${slotLabel");
    expect(totwPlusApp).toContain("role-player standouts");
    expect(totwPlusApp).toContain("rotation/role players who beat");
    expect(totwPlusApp).toContain("not two-way/camp 10-point weeks");
    expect(totwPlusApp).toContain("TotwStatsExportHud");
    expect(totwPlusApp).toContain("buildPlusStatsSheet");
    expect(totwPlusApp).toContain("exportTotwStatsPng");
    expect(totwPlusApp).not.toContain("fetchStandoutsInRange");
    expect(totwPlusApp).not.toContain("totwStarterStrips");
    expect(totwPlusApp).not.toContain("ddgm:team-of-the-week-composer");
  });

  it("puts gold on the cover lockup, seams, date pill, and swipe cue", () => {
    expect(coverCss).toMatch(/\.scc-title-line[\s\S]*?#facc15/);
    expect(coverCss).toContain(".scc-seam::after");
    expect(coverCss).toMatch(/\.scc-pill[\s\S]*?#d4af37/);
    expect(coverCss).toMatch(/\.scc-swipe__label[\s\S]*?#facc15/);
    expect(coverCss).toMatch(/\.scc-swipe__chev[\s\S]*?#d4af37/);
    expect(coverCss).toContain(".scc-board.is-gold");
    expect(coverApp).toContain("Gold");
    expect(coverApp).toContain("showGold");
  });

  it("keeps swipe on cover-page carousels and drops Ranked SWIPE", () => {
    const rankedGraphic = readFileSync(
      join(root, "rankedLineupsComposer/RankedLineupsGraphic.tsx"),
      "utf8",
    );
    const rankedCanvas = readFileSync(
      join(root, "rankedLineupsComposer/renderRankedLineupsCanvas.ts"),
      "utf8",
    );
    const plbGraphic = readFileSync(
      join(root, "potdLeaderboardComposer/PotdLeaderboardGraphic.tsx"),
      "utf8",
    );
    expect(rankedGraphic).not.toContain("rl-swipe");
    expect(rankedCanvas).not.toContain("SWIPE");
    expect(coverCss).toContain(".scc-swipe");
    expect(plbGraphic).toContain("plb-swipe");
    expect(coverApp).toContain("peekStatCardStatsLeft(draft.gameDate)");
  });

  it("exports a right-pointing Cover swipe chevron that matches the preview", () => {
    expect(coverLayout).toMatch(/SCC_SWIPE_SIZE = 88/);
    expect(coverLayout).toMatch(/SCC_SWIPE_LABEL = 18/);
    expect(coverLayout).toMatch(/SCC_SWIPE_CHEV = 22/);
    expect(coverCss).toMatch(/\.scc-swipe__label[\s\S]*?font-size:\s*calc\(18 \* var\(--u\)\)/);
    expect(coverCss).toMatch(/\.scc-swipe__chev \{[\s\S]*?width:\s*calc\(88 \* var\(--u\)\)/);
    expect(coverCss).toMatch(
      /\.scc-swipe__chev::after[\s\S]*?border-right:[\s\S]*?border-top:[\s\S]*?rotate\(45deg\)/,
    );
    expect(coverCanvas).toContain("moveTo(-arm, -arm)");
    expect(coverCanvas).toContain("lineTo(arm, -arm)");
    expect(coverCanvas).toContain("lineTo(arm, arm)");
    expect(coverCanvas).not.toContain("moveTo(-7 * s, 7 * s)");
    expect(coverCanvas).toContain("fillText(\"SWIPE\"");
  });

  it("keeps custom photos on the same graphic save and skips Cover auto-fill over them", () => {
    expect(browserStorage).toContain("writeDurableJson");
    expect(browserStorage).toContain("readDurableJson");
    expect(coverState).toContain("coverDraftOccupied");
    expect(coverApp).toContain("coverDraftOccupied(loaded)");
    expect(coverApp).toContain("autoFill.current = false");
    expect(coverApp).toContain("setRangeStandouts(rows)");
    expect(coverApp).toContain("if (!autoFill.current)");
    expect(coverApp).not.toMatch(/if \(!hydrated \|\| !autoFill\.current\)/);
    expect(composerSaves).toContain("stripComposerPhotos");
    expect(composerSaves).toContain("Saved as template (no photos).");
    expect(composerLibrary).toContain("writeNamedGraphics");
    expect(composerLibrary).toContain("namedGraphicUpdateId");
    expect(composerLibrary).toContain("existing.name !== normalizeGraphicName(name)");
    expect(composerSaves).toContain("selected || undefined");
    const hub = readFileSync(
      join(root, "instagramComposer/ComposerHub.tsx"),
      "utf8",
    );
    expect(hub).toContain("hydrateJsonStorage");
    expect(hub).toContain("persistReady");
  });

  it("copies postable captions on Every Team and Tier", () => {
    const etApp = readFileSync(
      join(root, "everyTeamComposer/EveryTeamComposerApp.tsx"),
      "utf8",
    );
    const tierApp = readFileSync(
      join(root, "tierListComposer/TierListComposerApp.tsx"),
      "utf8",
    );
    expect(etApp).toContain("Copy caption");
    expect(etApp).toContain("everyTeamCaption");
    expect(etApp).toContain("fetchEspnSeasonAverages");
    expect(etApp).toContain("hydrateLiveSeasonAverages");
    expect(etApp).toContain("rangeCoversSeasonToDate");
    expect(etApp.indexOf("<ComposerDateRange")).toBeLessThan(
      etApp.indexOf("Fill leaders"),
    );
    expect(etApp.indexOf("Same position")).toBeLessThan(
      etApp.indexOf("Fill leaders"),
    );
    expect(etApp.indexOf("Fill leaders")).toBeLessThan(
      etApp.indexOf("Sort 1–30"),
    );
    expect(etApp.indexOf("ComposerNamesToggle")).toBeLessThan(
      etApp.indexOf('label="Stats"'),
    );
    expect(etApp.indexOf('label="Stats"')).toBeLessThan(
      etApp.indexOf("Fill leaders"),
    );
    expect(etApp).toContain("alwaysShowMetric");
    expect(etApp).not.toContain("Auto-fill stat");
    expect(etApp).not.toContain("Auto-sort stat");
    expect(etApp).toContain("handleAutoFill(cellStatMetric)");
    expect(etApp).toContain("handleAutoSort(cellStatMetric)");
    expect(tierApp).toContain("Copy caption");
    expect(tierApp).toContain("tierListCaption");
    expect(tierApp).toContain("fetchEspnSeasonAverages");
    expect(tierApp).toContain("overlayCountingStats");
    expect(tierApp).toContain("Redo");
  });

  it("paints Every Team cell stats after the name fade so PNG export stays gold", () => {
    const canvas = readFileSync(
      join(root, "everyTeamComposer/renderEveryTeamCanvas.ts"),
      "utf8",
    );
    const css = readFileSync(
      join(root, "everyTeamComposer/everyTeamComposer.css"),
      "utf8",
    );
    const layout = readFileSync(
      join(root, "everyTeamComposer/everyTeamLayout.ts"),
      "utf8",
    );
    expect(canvas).toContain("paintEveryTeamCellStat");
    expect(canvas.indexOf("if (withFade)")).toBeLessThan(
      canvas.indexOf('context.fillStyle = "#facc15"'),
    );
    expect(layout).toContain("ET_STAT_SIZE = 19");
    expect(canvas).toContain("ET_STAT_SIZE * scale");
    expect(css).toContain(".et-cell__stat");
    expect(css).toContain("calc(19 * var(--u))");
    expect(css).toContain(".et-headshot.is-coach-stamp");
    expect(css).toContain("object-fit: contain");
  });

  it("drops the BALLACADEMY wordmark when BA is on and shrinks TOTW Plus logos", () => {
    const etGraphic = readFileSync(
      join(root, "everyTeamComposer/EveryTeamGraphic.tsx"),
      "utf8",
    );
    const totwPlusLayout = readFileSync(
      join(root, "teamOfTheWeekPlusComposer/teamOfTheWeekPlusLayout.ts"),
      "utf8",
    );
    const nameFade = readFileSync(
      join(root, "instagramComposer/PlayerNameFade.tsx"),
      "utf8",
    );
    expect(etGraphic).toContain("showBa ? null");
    expect(totwPlusLayout).toContain("PLUS_STARTER_LOGO = 18");
    expect(nameFade).toContain("ig-name-fade__lockup");
    expect(nameFade).toContain("shadow={1}");
    expect(nameFade).not.toMatch(/TeamLogo[\s\S]*cover/);
  });

  it("fills play-in scores on Auto-fill and ships real 9:16 plus POTD pack", () => {
    const playInApp = readFileSync(
      join(root, "playInComposer/PlayInComposerApp.tsx"),
      "utf8",
    );
    const rankedExport = readFileSync(
      join(root, "rankedLineupsComposer/exportRankedLineupsPng.ts"),
      "utf8",
    );
    const potdApp = readFileSync(
      join(root, "playerOfTheDayComposer/PlayerOfTheDayComposerApp.tsx"),
      "utf8",
    );
    const pyramidApp = readFileSync(
      join(root, "pyramidComposer/PyramidComposerApp.tsx"),
      "utf8",
    );
    const appMain = readFileSync(join(root, "main.tsx"), "utf8");
    expect(playInApp).toContain("applyLivePlayInScores");
    expect(rankedExport).not.toContain("toStoryCanvas");
    expect(potdApp).toContain("Export pack");
    expect(potdApp).toContain("story: true");
    expect(
      readFileSync(
        join(root, "teamOfTheWeekComposer/TeamOfTheWeekComposerApp.tsx"),
        "utf8",
      ),
    ).toContain("Export pack");
    expect(potdApp).toContain("leaderboardPackExtras");
    expect(potdApp).toContain('aria-label="Fill players from this night’s best lines"');
    expect(potdApp).toContain('aria-label={`${count} players`}');
    expect(potdApp).toContain("resizePotdCards");
    expect(potdApp).toContain("fillPotdFromStandouts");
    expect(
      potdApp.slice(
        potdApp.indexOf("const handleFillNight"),
        potdApp.indexOf("const handlePick"),
      ),
    ).not.toContain("addNamedLeaderboardEntries");
    expect(potdApp).toContain("rankPotdNightBest");
    expect(potdApp).toContain("potdPickerSuggestions");
    expect(potdApp).toContain("potdPickerSuggestions(nightBest)");
    expect(potdApp).toContain("fetchNightBoxAppearances");
    const potdState = readFileSync(
      join(root, "playerOfTheDayComposer/playerOfTheDayState.ts"),
      "utf8",
    );
    expect(potdState).not.toMatch(/POTD_PICKER_LIMIT\s*=\s*8/);
    expect(potdState).not.toContain(".slice(0, limit)");
    expect(potdApp).not.toContain("nightStandoutPickerRows(night.standouts)");
    expect(potdApp).toContain("W/L color");
    expect(potdApp).toContain('className="sc-field sc-hud-simple-keep"');
    expect(potdApp).toContain('aria-label="Color W/L on the score strip"');
    expect(potdApp).toContain("wlColor={wlColor}");
    expect(potdApp).toContain("showBa, wlColor");
    const potdGraphic = readFileSync(
      join(root, "playerOfTheDayComposer/PlayerOfTheDayGraphic.tsx"),
      "utf8",
    );
    const potdCanvas = readFileSync(
      join(root, "playerOfTheDayComposer/renderPlayerOfTheDayCanvas.ts"),
      "utf8",
    );
    expect(potdGraphic).toContain("pod-wl-chip is-win");
    expect(potdGraphic).toContain("pod-wl-chip is-loss");
    expect(potdGraphic).toContain("is-3up");
    expect(potdGraphic).toContain("is-empty-slot");
    expect(potdGraphic).toContain("is-abstain");
    expect(potdGraphic).toContain("isPotdCardEmpty");
    expect(potdGraphic).toContain("isPotdCardAbstained");
    expect(potdGraphic).toContain("POTD_ABSTAIN_NAME");
    expect(potdCanvas).toContain("isPotdCardEmpty");
    expect(potdCanvas).toContain("isPotdCardAbstained");
    expect(potdCanvas).toContain("POTD_ABSTAIN_NAME");
    expect(potdCanvas).toContain("if (empty)");
    expect(readFileSync(
      join(root, "playerOfTheDayComposer/playerOfTheDayComposer.css"),
      "utf8",
    )).toContain(".pod-card.is-empty-slot");
    expect(readFileSync(
      join(root, "playerOfTheDayComposer/playerOfTheDayComposer.css"),
      "utf8",
    )).toContain(".pod-card.is-abstain");
    expect(readFileSync(
      join(root, "playerOfTheDayComposer/playerOfTheDayComposer.css"),
      "utf8",
    )).toContain(".pod-board.is-exporting .pod-photo__tools");
    expect(potdCanvas).toContain("paintWlChip");
    expect(potdCanvas).toContain("potdResultChipFill");
    expect(potdCanvas).toContain("wlColor?: boolean");
    expect(potdCanvas).toContain("potdCardW(cardCount)");
    expect(pyramidApp).toContain("PYRAMID_AWARD_GROUPS");
    expect(appMain).toContain("applyComposerFavicon");
    const rankedApp = readFileSync(
      join(root, "rankedLineupsComposer/RankedLineupsComposerApp.tsx"),
      "utf8",
    );
    expect(rankedApp).toContain('aria-label="Story crop check"');
    expect(rankedApp).toContain("story={storyCrop}");
    expect(rankedApp).toContain("EVERY_TEAM_STAT_METRICS");
    expect(rankedApp).toContain("fillLineupByStatLeaders");
    expect(rankedApp).toContain('aria-label="Auto-fill stat"');
    expect(rankedApp).toContain('aria-label="Lineup season"');
    expect(rankedApp).toContain("Populate");
    expect(totwPlusApp).toContain("story={storyCrop}");
    expect(playInApp).toContain("story={storyCrop}");
    expect(pyramidApp).toContain("story={storyCrop}");
    expect(pyramidApp).toContain("STORY_DESIGN_HEIGHT");
    expect(pyramidApp).toContain('sc-stage__frame is-story');
    const plotApp = readFileSync(
      join(root, "plotComposer/PlotComposerApp.tsx"),
      "utf8",
    );
    expect(plotApp).toContain("populatePlotPoints");
    expect(plotApp).toContain('aria-label="X axis stat"');
    expect(plotApp).toContain('aria-label="Y axis stat"');
    expect(plotApp).toContain('aria-label="Swap X and Y"');
    expect(plotApp).toContain("Populate");
    expect(plotApp).toContain("PlayerFilterBar");
    expect(plotApp).toContain("showStatsWindow={false}");
    const playerFilters = readFileSync(
      join(root, "tierListComposer/PlayerFilterBar.tsx"),
      "utf8",
    );
    expect(playerFilters).toContain('aria-label="Stats from"');
    expect(playerFilters).toContain('label="Points"');
    expect(playerFilters).toContain('label="Minutes"');
    expect(playerFilters).toContain("statsWindowOptions");
    const statsWindow = readFileSync(
      join(root, "tierListComposer/statsWindow.ts"),
      "utf8",
    );
    expect(statsWindow).toContain('"2020s"');
    expect(statsWindow).toContain('"2010s"');
    expect(statsWindow).toContain('"2000s"');
    const compareApp = readFileSync(
      join(root, "compareComposer/CompareComposerApp.tsx"),
      "utf8",
    );
    const compareCss = readFileSync(
      join(root, "compareComposer/compareComposer.css"),
      "utf8",
    );
    const compareExport = readFileSync(
      join(root, "compareComposer/exportComparePng.ts"),
      "utf8",
    );
    expect(compareApp).toContain("story={storyCrop}");
    expect(compareApp).toContain("Swap sides");
    expect(compareApp).toContain("Reset keep photos");
    expect(compareApp).toContain("Blank post");
    expect(compareApp).toContain("Export 1:1");
    const statCardAppUx = readFileSync(
      join(root, "statCardComposer/StatCardComposerApp.tsx"),
      "utf8",
    );
    const headlineAppUx = readFileSync(
      join(root, "headlineComposer/HeadlineComposerApp.tsx"),
      "utf8",
    );
    expect(statCardAppUx).toContain("Reset keep photos");
    expect(statCardAppUx).toContain("Blank post");
    expect(statCardAppUx).toContain("Export 1:1");
    expect(headlineAppUx).toContain("Export 1:1");
    expect(headlineAppUx).toContain("Reset keep photos");
    expect(compareCss).toContain(".cmp-brand");
    const compareGraphic = readFileSync(
      join(root, "compareComposer/CompareGraphic.tsx"),
      "utf8",
    );
    expect(compareGraphic).toContain("CMP_BRAND");
    expect(compareGraphic).not.toContain("ba-logo-circled.png");
    expect(composerSaves).toContain("Duplicate this post");
    const tabs = readFileSync(
      join(root, "instagramComposer/ComposerTabs.tsx"),
      "utf8",
    );
    expect(tabs).toContain("Recents");
    expect(tabs).toContain("<details");
    expect(tabs).toContain("sc-tabs__recents-toggle");
    expect(tabs).not.toMatch(/<details[^>]*\sopen/);
    expect(tabs).toContain("Search composers");
    expect(tabs).toContain("ComposerNameStyleToggle");
    expect(compareExport).not.toContain("toStoryCanvas");
    expect(compareCss).toMatch(
      /\.cmp-board\.is-story \{[\s\S]*?aspect-ratio:\s*9\s*\/\s*16/,
    );
    expect(compareCss).toMatch(
      /\.cmp-photos \{[\s\S]*?bottom:\s*calc\(36 \* var\(--u\)\)/,
    );
    const totwCss = readFileSync(
      join(root, "teamOfTheWeekPlusComposer/teamOfTheWeekPlusComposer.css"),
      "utf8",
    );
    const rankedCss = readFileSync(
      join(root, "rankedLineupsComposer/rankedLineupsComposer.css"),
      "utf8",
    );
    expect(totwCss).toMatch(/\.twp-board \{[\s\S]*?display:\s*grid/);
    expect(rankedCss).toMatch(/\.rl-board \{[\s\S]*?display:\s*grid/);
    expect(totwCss).toMatch(
      /\.twp-board\.is-story \{[\s\S]*?aspect-ratio:\s*9\s*\/\s*16/,
    );
    const mockTradeApp = readFileSync(
      join(root, "mockTradeComposer/MockTradeComposerApp.tsx"),
      "utf8",
    );
    const mockTradeCss = readFileSync(
      join(root, "mockTradeComposer/mockTradeComposer.css"),
      "utf8",
    );
    const mockTradeExport = readFileSync(
      join(root, "mockTradeComposer/exportMockTradePng.ts"),
      "utf8",
    );
    expect(mockTradeApp).toContain("story={storyCrop}");
    expect(mockTradeApp).toContain("Add 3rd team");
    expect(mockTradeApp).toContain("Add pick");
    expect(mockTradeExport).not.toContain("toStoryCanvas");
    expect(mockTradeCss).toMatch(
      /\.mt-board\.is-story \{[\s\S]*?aspect-ratio:\s*9\s*\/\s*16/,
    );
  });

  it("pastes Cover photos into the last-clicked slot and drops faces below the fade", () => {
    const coverState = readFileSync(
      join(root, "statCardCoverComposer/statCardCoverState.ts"),
      "utf8",
    );
    const coverGraphic = readFileSync(
      join(root, "statCardCoverComposer/StatCardCoverGraphic.tsx"),
      "utf8",
    );
    const photoFrame = readFileSync(
      join(root, "playerOfTheDayComposer/PhotoFrame.tsx"),
      "utf8",
    );
    expect(coverCss).toContain("--photo-shift:");
    expect(coverCss).toMatch(
      /\.scc-cell \.pod-photo__img \{[\s\S]*?top:\s*calc\(var\(--photo-shift/,
    );
    expect(coverApp).toContain("coverPasteSlotIndex(photoTarget, activeIndex)");
    expect(coverApp).toContain('target.closest(".pod-photo")');
    expect(coverGraphic).toContain("onHover?.(index)");
    expect(coverGraphic).toContain("onPointerDown=");
    expect(coverGraphic).not.toContain("onPointerEnter={() => onHover?.(index)}");
    expect(coverState).toContain("coverPasteSlotIndex");
    expect(photoFrame).toMatch(
      /onPaste=\{\(event\) => \{\n\s*event\.stopPropagation\(\);/,
    );
  });

  it("keeps Headline transaction kickers on the chevron presets", () => {
    const presets = readFileSync(
      join(root, "instagramComposer/composerPresets.ts"),
      "utf8",
    );
    for (const plate of [
      "TRADE RUMOR",
      "TRADE",
      "SIGNING",
      "WAIVED",
      "BOUGHT OUT",
      "EXTENSION",
      "RE-SIGNED",
    ]) {
      expect(presets).toContain(plate);
    }
    expect(headlineApp).toContain("headline-kicker-presets");
  });

  it("opens Quote blank with a real-quote bank", () => {
    const quoteState = readFileSync(
      join(root, "quoteComposer/quoteState.ts"),
      "utf8",
    );
    expect(quoteState).toMatch(/DEFAULT_QUOTE = ""/);
    expect(quoteState).not.toContain("I’M HIM.");
    expect(quoteApp).toContain("Quote bank");
    expect(quoteApp).toContain("QUOTE_PRESETS");
  });

  it("shows empty photo tools on coarse pointers without waiting for hover", () => {
    expect(photo).toContain("@media (hover: none), (pointer: coarse)");
    expect(photo).toContain("min-height: 44px");
    expect(photo).toMatch(
      /@media \(hover: none\), \(pointer: coarse\)[\s\S]*?\.pod-photo\.is-empty \.pod-photo__tools[\s\S]*?opacity:\s*1/,
    );
  });

  it("keeps Cover photo tools on the portrait above the name fade", () => {
    expect(coverCss).toContain(
      "bottom: calc(var(--name-h) * var(--u) + 10 * var(--u))",
    );
    expect(coverCss).not.toMatch(
      /\.scc-cell \.pod-photo__tools \{[^}]*top:\s*calc\(8 \* var\(--u\)\)/,
    );
    expect(statCardCss).toContain("top: calc(112 * var(--u))");
    expect(headlineCss).toContain("top: calc(108 * var(--u))");
  });

  it("keeps empty pick chrome visible and hides filled zoom until hover or Edit", () => {
    const photoFrame = readFileSync(
      join(root, "playerOfTheDayComposer/PhotoFrame.tsx"),
      "utf8",
    );
    const photoCss = readFileSync(
      join(root, "playerOfTheDayComposer/playerOfTheDayComposer.css"),
      "utf8",
    );
    expect(photoFrame).toMatch(/pickLabel = "Pick player"/);
    expect(headlineGraphic).toContain('pickLabel="Pick player"');
    expect(photoCss).toMatch(
      /\.pod-photo__tools \{\n(?:[^\n]+\n){0,8}\s*opacity:\s*1;/,
    );
    expect(photoCss).toContain(".pod-photo:not(.is-empty) .pod-photo__tools");
    expect(photoCss).toMatch(
      /\.pod-photo:not\(\.is-empty\) \.pod-photo__tools \{\s*opacity:\s*0;/,
    );
    expect(photoCss).toContain(".sc-root.is-photo-edit .pod-photo__tools");
  });

  it("ships the extras pack: range, multi-highlight, 2–4 cover, 6–10 lineup, duo, HUD Simple", () => {
    const tabs = readFileSync(
      join(root, "instagramComposer/ComposerTabs.tsx"),
      "utf8",
    );
    const hub = readFileSync(
      join(root, "instagramComposer/ComposerHub.tsx"),
      "utf8",
    );
    const rankedApp = readFileSync(
      join(root, "rankedLineupsComposer/RankedLineupsComposerApp.tsx"),
      "utf8",
    );
    const plotApp = readFileSync(
      join(root, "plotComposer/PlotComposerApp.tsx"),
      "utf8",
    );
    const coverApp = readFileSync(
      join(root, "statCardCoverComposer/StatCardCoverComposerApp.tsx"),
      "utf8",
    );
    const etApp = readFileSync(
      join(root, "everyTeamComposer/EveryTeamComposerApp.tsx"),
      "utf8",
    );
    const compareApp = readFileSync(
      join(root, "compareComposer/CompareComposerApp.tsx"),
      "utf8",
    );
    const mockTradeApp = readFileSync(
      join(root, "mockTradeComposer/MockTradeComposerApp.tsx"),
      "utf8",
    );
    const totwApp = readFileSync(
      join(root, "teamOfTheWeekComposer/TeamOfTheWeekComposerApp.tsx"),
      "utf8",
    );
    expect(tabs).toContain("Simple");
    expect(tabs).toContain("Full");
    expect(tabs).toContain("Last {exports.length} PNGs");
    expect(tabs).toContain("Re-download");
    expect(tabs).toContain("downloadExportHistoryItem");
    expect(tabs).toContain('mode: "injury"');
    expect(tabs).toContain('mode: "schedule"');
    expect(tabs).toContain('mode: "shot-chart"');
    expect(tabs).toContain('mode: "picks"');
    expect(tabs).toContain('mode: "takeaways-cover"');
    expect(tabs).toContain('mode: "takeaways-card"');
    expect(tabs).toContain('mode: "leader-bars"');
    expect(tabs).toContain('mode: "leader-split"');
    expect(tabs).toContain('mode: "split-board"');
    expect(tabs).toContain('mode: "6moy-odds"');
    expect(tabs).toContain('mode: "mvp-race"');
    expect(tabs).toContain('mode: "lineup-compare"');
    expect(tabs).toContain('mode: "poster-news"');
    expect(tabs).toContain('mode: "dual-ranks"');
    expect(tabs).toContain('mode: "quad"');
    expect(tabs).toContain('mode: "scratch"');
    expect(hub).toContain("PicksComposerApp");
    expect(hub).toContain("TakeawaysCoverComposerApp");
    expect(hub).toContain("TakeawaysCardComposerApp");
    expect(hub).toContain("LeaderBarsComposerApp");
    expect(hub).toContain("LeaderSplitComposerApp");
    expect(hub).toContain("SplitBoardComposerApp");
    expect(hub).toContain("SixthManOddsComposerApp");
    expect(hub).toContain("MvpRaceComposerApp");
    expect(hub).toContain("LineupCompareComposerApp");
    expect(hub).toContain("PosterNewsComposerApp");
    expect(hub).toContain("DualRanksComposerApp");
    expect(hub).toContain("QuadComposerApp");
    expect(hub).toContain("ScratchComposerApp");
    expect(hub).toContain("is-hud-simple");
    expect(hub).toContain("InjuryComposerApp");
    expect(sheet).toContain(".sc-root.is-hud-simple .sc-toolbar__filters");
    expect(sheet).not.toMatch(
      /\.sc-root\.is-hud-simple \.sc-toolbar__board \{\s*display:\s*none/,
    );
    expect(sheet).not.toMatch(
      /\.sc-root\.is-hud-simple \.sc-toolbar__persist \{\s*display:\s*none/,
    );
    expect(sheet).toContain(".sc-toolbar .sc-toolbar__scroll");
    expect(sheet).toContain(
      ".sc-root.is-hud-simple .sc-toolbar__board > :not(.sc-look--select)",
    );
    expect(sheet).toMatch(
      /\.sc-toolbar__slot\[data-slot\]::before[\s\S]*?display:\s*none/,
    );
    expect(sheet).toContain(".sc-toolbar__row--actions");
    expect(sheet).toMatch(
      /\.sc-toolbar \.sc-toolbar__row--actions \{\s*display:\s*contents/,
    );
    expect(sheet).toContain(".sc-root.is-hud-simple .sc-field--inline");
    expect(sheet).not.toMatch(
      /\.sc-root\.is-hud-simple \.sc-toolbar__identity \{\s*display:\s*none/,
    );
    expect(sheet).toContain(".sc-root.is-hud-simple .sc-stat-slots");
    expect(composerSaves).toContain("Save as template");
    expect(composerSaves).toContain("sc-field--inline");
    expect(composerSaves).toContain("sc-hud-full-only");
    expect(composerSaves).not.toMatch(
      /Save as template[\s\S]{0,80}sc-hud-full-only/,
    );
    expect(sheet).not.toMatch(
      /\.sc-root\.is-hud-simple \.sc-tabs__group:not\(\.sc-tabs__group--recents\) \{\s*display:\s*none/,
    );
    expect(sheet).toContain(".sc-root.is-hud-simple .sc-hud-full-only");
    expect(sheet).toMatch(
      /\.sc-root\.is-hud-simple \.sc-toolbar__row--actions \.sc-hud-full-only \{\s*display:\s*none/,
    );
    const standingsHud = readFileSync(
      join(root, "standingsComposer/StandingsComposerApp.tsx"),
      "utf8",
    );
    const playInHud = readFileSync(
      join(root, "playInComposer/PlayInComposerApp.tsx"),
      "utf8",
    );
    const mockTradeHud = readFileSync(
      join(root, "mockTradeComposer/MockTradeComposerApp.tsx"),
      "utf8",
    );
    const scheduleHud = readFileSync(
      join(root, "scheduleComposer/ScheduleComposerApp.tsx"),
      "utf8",
    );
    const presetSelect = readFileSync(
      join(root, "instagramComposer/TitlePresetSelect.tsx"),
      "utf8",
    );
    expect(standingsHud).toMatch(
      /className="sc-field sc-hud-full-only"[\s\S]*Last week East/,
    );
    expect(standingsHud).toMatch(
      /className="sc-field sc-hud-full-only"[\s\S]*Last week West/,
    );
    expect(playInHud).toContain('className="sc-field sc-hud-full-only"');
    expect(playInHud).toContain("East 7v8");
    expect(mockTradeHud).toContain("sc-toolbar__picks");
    expect(mockTradeHud).not.toMatch(/sc-toolbar__picks sc-hud-full-only/);
    expect(mockTradeHud).toContain("sc-hud-full-only");
    expect(mockTradeHud).toContain("sc-field--pick");
    expect(standingsHud).toContain("sc-field--subtitle");
    const takeawaysCoverHud = readFileSync(
      join(root, "takeawaysComposer/TakeawaysCoverComposerApp.tsx"),
      "utf8",
    );
    const takeawaysCardHud = readFileSync(
      join(root, "takeawaysComposer/TakeawaysCardComposerApp.tsx"),
      "utf8",
    );
    expect(takeawaysCoverHud).toMatch(
      /sc-stage__frame[\s\S]*className="sc-status"/,
    );
    expect(takeawaysCardHud).toMatch(
      /sc-stage__frame[\s\S]*className="sc-status"/,
    );
    expect(takeawaysCoverHud).toContain("landCarriedTakeawaysPlayer");
    expect(coverApp).toContain("landCarriedCoverPlayer");
    expect(scheduleHud).toContain('simpleSet="night"');
    expect(presetSelect).toContain("sc-field--preset");
    expect(totwApp).toContain('simpleSet="week"');
    expect(coverApp).toContain('simpleSet="night"');
    expect(coverApp).toContain("onJumpLastNight");
    expect(coverApp).toContain('label: "Photo look"');
    expect(coverApp).toContain('label: "Story crop"');
    expect(statCardApp).toContain('simpleSet="night"');
    expect(statCardApp).toContain('label: "Photo look"');
    expect(headlineApp).toContain('className="sc-hud-full-only"');
    expect(headlineApp).toContain("onJumpLastNight");
    const potdApp = readFileSync(
      join(root, "playerOfTheDayComposer/PlayerOfTheDayComposerApp.tsx"),
      "utf8",
    );
    expect(potdApp).toContain('className="sc-look sc-hud-full-only"');
    expect(potdApp).toContain("onJumpLastNight");
    expect(potdApp).toContain("Export PNG");
    expect(potdApp).toContain("sc-hud-full-only");
    expect(potdApp).toContain("landCarriedPotdPlayer");
    expect(potdApp).toContain("FILLED_POTD_TITLE");
    expect(potdApp).toContain("Change player");
    expect(potdApp).toContain("POTD_ABSTAIN_LABEL");
    expect(potdApp).toContain("showClearChip");
    expect(potdApp).toContain("abstainSlot");
    expect(potdApp).toContain("isBlankPersonId");
    expect(potdApp).toContain("coercePotdAbstainCard");
    const compareHud = readFileSync(
      join(root, "compareComposer/CompareComposerApp.tsx"),
      "utf8",
    );
    expect(compareHud).toContain("landCarriedComparePlayer");
    const picker = readFileSync(
      join(root, "tierListComposer/PlayerPicker.tsx"),
      "utf8",
    );
    expect(picker).toContain("onJumpLastNight");
    expect(picker).toContain("Blank person");
    expect(picker).toContain("showClearChip");
    expect(picker).toContain("clearAriaLabel");
    expect(picker).toContain("newBlankPersonId");
    expect(picker).toContain("includeCoaches = true");
    expect(picker).toContain("collegeHeadshotUrl");
    expect(picker).toContain("tl-picker-mug");
    expect(picker).toContain("fetchEspnSeasonAverages");
    expect(picker).toContain("hydrateLiveSeasonAverages");
    expect(sheet).toContain("img.tl-picker-mug");
    expect(sheet).toContain("object-position: center 18%");
    expect(picker).toContain("filterSuggestedPickerRows");
    expect(picker).toContain("Filter recs by name");
    expect(picker).toContain("Filter recs by points");
    expect(picker).toContain('applySort("points")');
    expect(picker).toContain("Night PTS");
    expect(picker).toContain("Gold recs sort by that night’s PTS");
    expect(picker).toContain("Filter last night");
    expect(picker).toContain("const showRecsSection = hasRecChrome");
    expect(picker).not.toMatch(/showRecsSection =\s*!query\.trim\(\)/);
    expect(picker).toContain("` · ${recRows.length}`");
    const dateRangeHud = readFileSync(
      join(root, "instagramComposer/ComposerDateRange.tsx"),
      "utf8",
    );
    expect(dateRangeHud).toContain("alwaysShowDates");
    expect(dateRangeHud).toContain("includeFullSeason");
    expect(dateRangeHud).toContain('label: "Full season"');
    expect(dateRangeHud).toContain("Range start");
    expect(dateRangeHud).toContain("Range end");
    expect(picker.indexOf("sc-picker__suggested")).toBeLessThan(
      picker.indexOf("sc-picker__filters-slot"),
    );
    expect(totwApp).toContain("ComposerDateRange");
    expect(totwApp).toContain("fillStartersFromStandouts");
    expect(totwApp).toContain("fetchRangeProduction");
    expect(totwApp).toContain("totwPickerSuggestions");
    expect(totwApp).not.toContain("positionless: true");
    expect(totwApp).not.toContain("fetchStandoutsInRange");
    expect(totwApp).toContain("PG, SG, SF, PF, C");
    expect(totwApp).toContain("TotwStatsExportHud");
    expect(totwApp).toContain("buildTotwStatsSheet");
    expect(totwApp).toContain("exportTotwStatsPng");
    const totwStatsHud = readFileSync(
      join(root, "teamOfTheWeekComposer/TotwStatsExportHud.tsx"),
      "utf8",
    );
    expect(totwStatsHud).toContain("Copy stats");
    expect(totwStatsHud).toContain("Download CSV");
    expect(totwStatsHud).toContain("Stats sheet");
    const totwStats = readFileSync(
      join(root, "teamOfTheWeekComposer/totwStatsExport.ts"),
      "utf8",
    );
    expect(totwStats).toContain('"GP"');
    expect(totwStats).toContain('"PTS"');
    expect(totwStats).toContain('"3PM"');
    expect(totwStats).toContain('"TS%"');
    expect(totwStats).toContain('"eFG%"');
    expect(totwStats).toContain("buildPlusStatsSheet");
    expect(totwStats).toContain("totwStatsSheetName");
    const totwStatsGraphic = readFileSync(
      join(root, "teamOfTheWeekComposer/TotwStatsGraphic.tsx"),
      "utf8",
    );
    expect(totwStatsGraphic).toContain("totwStatsSheetName");
    expect(totwStatsGraphic).not.toContain("composerNameLines");
    const totwStatsCanvas = readFileSync(
      join(root, "teamOfTheWeekComposer/renderTotwStatsCanvas.ts"),
      "utf8",
    );
    expect(totwStatsCanvas).toContain("totwStatsSheetName");
    expect(totwStatsCanvas).not.toContain("composerNameLines");
    const totwStatsLayout = readFileSync(
      join(root, "teamOfTheWeekComposer/totwStatsLayout.ts"),
      "utf8",
    );
    const totwStatsCss = readFileSync(
      join(root, "teamOfTheWeekComposer/totwStatsComposer.css"),
      "utf8",
    );
    expect(totwStatsLayout).toContain("TWS_HEAD_SIZE = 13");
    expect(totwStatsLayout).toContain("TWS_VALUE_SIZE = 19");
    expect(totwStatsCanvas).toContain("TWS_HEAD_SIZE");
    expect(totwStatsCanvas).toContain("TWS_VALUE_SIZE");
    expect(totwStatsCss).toMatch(
      /\.tws-th \{[\s\S]*?font-size:\s*calc\(13 \* var\(--u\)\)/,
    );
    expect(totwStatsCss).toMatch(
      /\.tws-td \{[\s\S]*?font-size:\s*calc\(19 \* var\(--u\)\)/,
    );
    expect(totwStatsCss).toMatch(
      /\.tws-player__name \{[\s\S]*?font-size:\s*calc\(13 \* var\(--u\)\)/,
    );
    const totwGraphic = readFileSync(
      join(root, "teamOfTheWeekComposer/TeamOfTheWeekGraphic.tsx"),
      "utf8",
    );
    expect(totwGraphic).not.toContain("totwStatsFromStandout");
    expect(totwGraphic).not.toContain("Copy stats");
    expect(sheet).toContain(".sc-team.is-deserving");
    expect(picker).toContain("deserving");
    expect(picker).toContain("is-deserving");
    expect(totwPlusApp).toContain("PG, SG, SF, PF, C");
    expect(rankedApp).toContain("parsePositionLabels(undefined");
    expect(coverApp).toContain("ComposerDateRange");
    expect(statCardApp).toContain("ComposerDateRange");
    expect(rankedApp).toContain("ComposerHudSelect");
    expect(rankedApp).toContain("Ranked lineup template");
    expect(rankedApp).toContain("RANKED_LINEUP_TEMPLATES");
    expect(rankedApp).toContain("Lineup size");
    expect(rankedApp).toContain("RANKED_LINEUP_STRIP_MAX");
    expect(plotApp).toContain("togglePlotId");
    expect(plotApp).toContain("highlightedIds");
    expect(plotApp).toContain("applyPlot");
    expect(plotApp).toContain("skipLivePlot");
    expect(plotApp).toContain("setPopulated");
    expect(plotApp).toContain('label="All names"');
    expect(plotApp).toContain('ariaLabel="Include names on every plot dot"');
    expect(plotApp).toContain("remember={false}");
    expect(plotApp).toContain("writePlotAllNames");
    expect(plotApp).toContain("PLOT_ALL_NAMES_KEY");
    const namesToggle = readFileSync(
      join(root, "instagramComposer/ComposerNamesToggle.tsx"),
      "utf8",
    );
    expect(namesToggle).toContain("remember = true");
    expect(namesToggle).toContain("writeLastShowNames");
    const nameStyle = readFileSync(
      join(root, "instagramComposer/composerNameStyle.ts"),
      "utf8",
    );
    const nameFade = readFileSync(
      join(root, "instagramComposer/PlayerNameFade.tsx"),
      "utf8",
    );
    expect(nameStyle).toContain("COMPOSER_NAME_STYLE_EVENT");
    expect(nameStyle).toContain("composerNameLines");
    expect(nameStyle).toContain("isComposerNameSuffix");
    expect(nameStyle).toContain('formatComposerName(firstName, lastName, "initial")');
    expect(nameFade).toContain("useComposerNameStyle");
    expect(nameFade).toContain("composerNameLines");
    expect(coverApp).toContain("portraitCount");
    const injuryGraphic = readFileSync(
      join(root, "injuryComposer/InjuryGraphic.tsx"),
      "utf8",
    );
    const scheduleGraphic = readFileSync(
      join(root, "scheduleComposer/ScheduleGraphic.tsx"),
      "utf8",
    );
    const injuryCss = readFileSync(
      join(root, "injuryComposer/injuryComposer.css"),
      "utf8",
    );
    const scheduleCss = readFileSync(
      join(root, "scheduleComposer/scheduleComposer.css"),
      "utf8",
    );
    const picksGraphic = readFileSync(
      join(root, "picksComposer/PicksGraphic.tsx"),
      "utf8",
    );
    const picksApp = readFileSync(
      join(root, "picksComposer/PicksComposerApp.tsx"),
      "utf8",
    );
    const picksCss = readFileSync(
      join(root, "picksComposer/picksComposer.css"),
      "utf8",
    );
    const picksCanvas = readFileSync(
      join(root, "picksComposer/renderPicksCanvas.ts"),
      "utf8",
    );
    expect(injuryGraphic).toContain("inj-team__logo");
    expect(injuryGraphic).toContain("injuryFillLayout");
    expect(scheduleGraphic).toContain("sch-game__logo");
    expect(scheduleGraphic).toContain("sch-day__games");
    expect(injuryCss).toContain("grid-template-rows: repeat(var(--inj-rows");
    expect(injuryCss).toContain("align-content: stretch");
    expect(injuryCss).toMatch(/\.inj-team__logo \{[\s\S]*?position:\s*relative/);
    expect(scheduleCss).toContain(".sch-day__games");
    expect(scheduleCss).toMatch(/\.sch-game__logo \{[\s\S]*?position:\s*relative/);
    expect(picksGraphic).toContain("pk-logo");
    expect(picksGraphic).toContain("pk-check");
    expect(picksGraphic).toContain("pk-line");
    expect(picksGraphic).toContain("picksNameLabel");
    expect(picksGraphic).not.toContain(" @</span>");
    expect(picksCanvas).toContain("picksNameLabel");
    expect(picksGraphic).toContain("sortPicksGames");
    expect(picksGraphic).not.toContain("picksConferenceGroups");
    expect(picksApp).toContain("TeamPicker");
    expect(picksApp).toContain("picksDefaultTitle");
    expect(picksApp).toContain("isAutoPicksTitle");
    expect(picksApp).toContain("mergePicksFill");
    expect(picksApp).toContain("restorePicksLines");
    expect(picksApp).toContain("fetchMissingPicksLines");
    const picksStateSrc = readFileSync(
      join(root, "picksComposer/picksState.ts"),
      "utf8",
    );
    expect(picksStateSrc).toContain("PICKS_EVENT_SUMMARY_URL");
    expect(picksStateSrc).toContain("parseEspnProjectedStarters");
    expect(picksStateSrc).toContain("findPicksLineup");
    expect(picksStateSrc).toContain("PICKS_DEPTHCHARTS_PROXY_URL");
    expect(picksStateSrc).not.toContain("parseEspnBoxscoreStarters");
    expect(picksStateSrc).toContain("pickcenter");
    expect(picksStateSrc).toContain("formatPicksDailyRecordLine");
    expect(picksApp).toContain('aria-label="Refresh lines"');
    expect(picksApp).toContain("Refresh lines");
    expect(picksApp).toContain("void refreshLines(draft.date, true)");
    expect(picksApp).toContain("setPicksTeam");
    expect(picksApp).toContain("showTotal");
    expect(picksApp).toContain("Plate opacity");
    expect(picksCss).toContain("--pk-plate-opacity");
    expect(picksCss).toContain("#161616 22%");
    expect(picksCss).not.toContain("#161616 36%");
    expect(picksCss).not.toContain("#161616 16%");
    expect(picksCanvas).toContain("addColorStop(0.22");
    expect(picksCss).not.toContain(".pk-logo.is-on:not(.is-empty)::after");
    expect(picksCss).toContain(".pk-check.is-on");
    expect(picksCss).toContain("border-radius: 50%");
    expect(picksCss).not.toContain(".pk-mark");
    expect(picksCss).toContain(".pk-board.is-exporting .pk-check:not(.is-on)");
    expect(picksCss).toContain(".pk-board.is-exporting .pk-lineup-info");
    expect(picksCss).toContain(".pk-board.is-exporting .pk-lineup-panel");
    expect(picksCss).toContain(".pk-lineup-info--visible");
    expect(picksCss).toContain("width: calc(36 * var(--u))");
    expect(picksCss).toContain(".pk-row.is-lineup");
    expect(picksCss).toContain(".pk-board:has(.pk-row.is-lineup)");
    expect(picksGraphic).toContain("Projected lineups");
    expect(picksGraphic).not.toContain("PicksLineupOverlay");
    expect(picksGraphic).toContain("Projected lineups for ${game.awayId}");
    expect(picksGraphic).toContain("findPicksLineup");
    expect(picksGraphic).toContain("pk-lineup-info--visible");
    expect(picksGraphic).toContain("exporting ? null");
    expect(picksGraphic).toContain("lineupsOpenId === game.id");
    expect(picksApp).toContain("fetchPicksNightLineups");
    expect(picksApp).toContain("showComposerToast");
    expect(picksApp).toContain("lineupsOpenId");
    expect(picksApp).not.toContain('aria-label="Projected lineups"');
    expect(picksCanvas).not.toContain("pk-lineup");
    expect(picksCanvas).not.toContain("Projected lineups");
    expect(picksCanvas).not.toContain("Starting lineups");
    expect(picksCss).toContain(".pk-ats");
    expect(picksCss).toContain(".pk-ats-lockup");
    expect(picksCss).toContain(".pk-ats-kicker");
    expect(picksCss).toContain(".pk-ats-daily");
    expect(picksCss).toContain(".pk-record-stack");
    expect(picksGraphic).toContain("dailyRecord");
    expect(picksApp).toContain("formatPicksDailyRecordLine");
    expect(picksCanvas).toContain("dailyRecord");
    expect(picksCanvas).toContain("PICKS_DAILY_SIZE");
    expect(picksCss).toContain("calc(54 * var(--u))");
    expect(picksCss).not.toContain(".pk-footer");
    expect(picksCss).not.toContain(".pk-parlay");
    expect(picksCss).not.toContain(".pk-side.is-dim");
    expect(picksCss).toContain(".pk-ticket.is-dim");
    expect(picksCss).toContain(".pk-ticket.is-on .pk-line");
    expect(picksCss).toContain(".pk-ticket.is-dim .pk-line");
    expect(picksCss).toContain(".pk-date-notch");
    expect(picksCss).toContain(".pk-title-plate");
    expect(picksCanvas).not.toContain("paintLogoRing");
    expect(picksCanvas).toContain("paintCheck");
    expect(picksCanvas).toContain("visiblePicksGames");
    expect(picksCanvas).toContain("picksLineForSide");
    expect(picksCanvas).toContain("picksDatePill");
    expect(picksCanvas).toContain("muted ? 0.4");
    expect(picksCanvas).toContain("muted ? 700 : 900");
    expect(picksGraphic).toContain("pk-logo-edit");
    expect(picksGraphic).not.toContain("pk-mark");
    expect(picksGraphic).not.toContain("picksRecordLine");
    expect(picksGraphic).toContain("pk-ats");
    expect(picksGraphic).toContain("pk-ats-lockup");
    expect(picksGraphic).toContain("picksRecordKicker");
    expect(picksGraphic).not.toContain("pk-footer");
    expect(picksGraphic).not.toContain("pk-parlay");
    expect(picksGraphic).toContain("muted ? \"is-dim\"");
    expect(picksGraphic).not.toContain("pk-side.is-dim");
    expect(picksGraphic).toContain("visiblePicksGames");
    expect(picksApp).toContain("PICKS_LEDGER_KEY");
    expect(picksApp).toContain("Picks record");
    expect(picksApp).toContain("Record wins");
    expect(picksApp).toContain("Record losses");
    expect(picksApp).toContain("Record pushes");
    expect(picksApp).toContain("0-0-0 until a lock is graded");
    expect(picksApp).toContain("setPicksRecordField");
    expect(picksApp).toContain("ungradedPicksDates");
    expect(picksApp).toContain("applyScoresToPicksLedger");
    expect(picksCanvas).toContain("arc(x, y, size / 2");
    expect(picksCanvas).toContain("atsRecord");
    expect(picksCanvas).toContain("PICKS_RECORD_PLATE_H");
    expect(picksCanvas).toContain("picksRecordKicker");
    expect(picksCanvas).not.toContain("weekY + weekH + 12");
    expect(picksCanvas).not.toContain("picksRecordLine");
    expect(picksApp).toContain("ComposerHudExtras");
    expect(picksApp).toContain("picksCaptionLines");
    expect(picksApp).toContain('label: "Juice"');
    expect(picksApp).toContain('label: "Confidence"');
    expect(picksApp).toContain("Toggle ATS or straight up");
    const coverNameFade = readFileSync(
      join(root, "instagramComposer/PlayerNameFade.tsx"),
      "utf8",
    );
    const nameFadeCss = readFileSync(
      join(root, "instagramComposer/playerNameFade.css"),
      "utf8",
    );
    expect(coverNameFade).toContain("abbreviateOverflowName");
    expect(nameFadeCss).toContain("ig-name-fade__lockup");
    expect(nameFadeCss).toContain("align-items: center");
    const fadeDraw = readFileSync(
      join(root, "instagramComposer/drawPlayerNameFade.ts"),
      "utf8",
    );
    expect(fadeDraw).toContain("drawCenteredLogo");
    expect(fadeDraw).not.toContain("drawCoveredLogo");
    expect(nameFadeCss).toContain("white-space: nowrap");
    expect(coverCss).toContain("white-space: nowrap");
    expect(etApp).toContain("Two players per team");
    expect(etApp).toContain('aria-label="Per game, totals, or per minute"');
    expect(etApp).toContain("EVERY_TEAM_STAT_RATES");
    expect(etApp).toContain("ComposerDateRange");
    expect(etApp).toContain("alwaysShowDates");
    expect(etApp).toContain("includeFullSeason");
    expect(etApp).toContain('label="Stats"');
    expect(etApp).toContain("alwaysShowMetric");
    expect(etApp).not.toContain("nightAuto");
    expect(etApp).toContain("Show player names on cells");
    expect(compareApp).toContain("last-5");
    expect(compareApp).toContain("this-week");
    expect(mockTradeApp).toContain("showSalaries");
    expect(statCardApp).toContain("showHighPip");
    expect(statCardApp).toContain('aria-label="Season and career high pip"');
    expect(statCardApp).not.toContain('key: "high-pip"');
    expect(statCardApp).toContain("reapplyHighs");
    expect(statCardApp).toContain("rememberHighPip");
    expect(statCardApp).toContain("withStatCardHighPip");
    expect(statCardApp).toContain("void reapplyHighs(player.id)");
    expect(statCardApp).toContain("rememberHighPip(false)");
    const statGraphic = readFileSync(
      join(root, "statCardComposer/StatCardGraphic.tsx"),
      "utf8",
    );
    expect(statGraphic).toContain("statHighLabel");
    expect(statCardCanvas).toContain("statHighLabel");
    expect(statCardCanvas).toMatch(/const size = 24 \* s/);
    expect(statCardCss).toMatch(
      /\.stc-high \{[\s\S]*?position:\s*relative[\s\S]*?font-size:\s*calc\(24 \* var\(--u\)\)/,
    );
    expect(coverCss).toContain(
      "bottom: calc(var(--name-h) * var(--u) + 10 * var(--u))",
    );
  });

  it("lets Andrew drag-swap player slots on the preview", () => {
    const totwGraphic = readFileSync(
      join(root, "teamOfTheWeekComposer/TeamOfTheWeekGraphic.tsx"),
      "utf8",
    );
    const totwApp = readFileSync(
      join(root, "teamOfTheWeekComposer/TeamOfTheWeekComposerApp.tsx"),
      "utf8",
    );
    const totwPlusGraphic = readFileSync(
      join(root, "teamOfTheWeekPlusComposer/TeamOfTheWeekPlusGraphic.tsx"),
      "utf8",
    );
    const rankedGraphic = readFileSync(
      join(root, "rankedLineupsComposer/RankedLineupsGraphic.tsx"),
      "utf8",
    );
    const rankedState = readFileSync(
      join(root, "rankedLineupsComposer/rankedLineupsState.ts"),
      "utf8",
    );
    const rankedApp = readFileSync(
      join(root, "rankedLineupsComposer/RankedLineupsComposerApp.tsx"),
      "utf8",
    );
    const photoFrame = readFileSync(
      join(root, "playerOfTheDayComposer/PhotoFrame.tsx"),
      "utf8",
    );
    const coverGraphic = readFileSync(
      join(root, "statCardCoverComposer/StatCardCoverGraphic.tsx"),
      "utf8",
    );
    const pyramidGraphic = readFileSync(
      join(root, "pyramidComposer/PyramidGraphic.tsx"),
      "utf8",
    );
    const compareGraphic = readFileSync(
      join(root, "compareComposer/CompareGraphic.tsx"),
      "utf8",
    );
    const mockTradeGraphic = readFileSync(
      join(root, "mockTradeComposer/MockTradeGraphic.tsx"),
      "utf8",
    );
    expect(totwGraphic).toContain("data-composer-slot");
    expect(totwGraphic).toContain("useComposerSlotSwap");
    expect(totwGraphic).toContain("slotSwapEnabled");
    expect(totwApp).toContain("swapStrips");
    expect(totwPlusGraphic).toContain("data-composer-slot");
    expect(totwPlusGraphic).toContain("onSwapStart={slotSwap.startDrag}");
    expect(totwPlusGraphic).toContain("canSwap: plusSlotsCanSwap");
    expect(totwPlusGraphic).toContain("canSlotSwap={plusSlotsCanSwap}");
    expect(totwPlusApp).toContain("swapStrips");
    expect(totwPlusApp).toContain("plusSlotsCanSwap");
    expect(totwPlusApp).not.toContain("across either row");
    expect(rankedGraphic).toContain("data-composer-slot");
    expect(rankedGraphic).toContain("useComposerSlotSwap");
    expect(rankedState).toContain("swapRankedLineup");
    expect(rankedApp).toContain("swapRankedLineup");
    expect(photoFrame).toContain("slotSwapEnabled");
    expect(photoFrame).toContain("canSlotSwap");
    expect(coverGraphic).toContain("data-composer-slot");
    expect(coverGraphic).toContain("onHover?.(index)");
    expect(pyramidGraphic).toContain("data-composer-slot");
    expect(compareGraphic).toContain("data-composer-slot");
    expect(mockTradeGraphic).toContain("mockTradePlayerSlot");
    expect(mockTradeGraphic).toContain("data-composer-slot");
    const standingsGraphic = readFileSync(
      join(root, "standingsComposer/StandingsGraphic.tsx"),
      "utf8",
    );
    const standingsApp = readFileSync(
      join(root, "standingsComposer/StandingsComposerApp.tsx"),
      "utf8",
    );
    const rankingState = readFileSync(
      join(root, "standingsComposer/rankingState.ts"),
      "utf8",
    );
    expect(standingsGraphic).toContain("data-composer-slot");
    expect(standingsGraphic).toContain("useComposerSlotSwap");
    expect(standingsGraphic).toContain("standingRecordForTeam");
    expect(standingsApp).toContain("insertRankingSlots");
    expect(standingsApp).toContain("Save last week East");
    expect(standingsApp).toContain("Save last week West");
    expect(standingsApp).toContain("LAST_WEEK_STORAGE_KEYS");
    expect(standingsApp).toContain("shouldSnapshotLastWeek");
    expect(standingsApp).toContain("Last-week movement arrows");
    expect(standingsApp).toContain("ComposerHudSelect");
    expect(rankingState).toContain("insertRankingSlots");
    expect(rankingState).toContain("last-week:east");
    expect(rankingState).toContain("last-week:west");
  });

  it("ships HUD extras 17–32 on the shared chrome", () => {
    const tabs = readFileSync(
      join(root, "instagramComposer/ComposerTabs.tsx"),
      "utf8",
    );
    const hub = readFileSync(
      join(root, "instagramComposer/ComposerHub.tsx"),
      "utf8",
    );
    const grade = readFileSync(
      join(root, "instagramComposer/PhotoGradeToggle.tsx"),
      "utf8",
    );
    const pack = readFileSync(
      join(root, "instagramComposer/exportPack.ts"),
      "utf8",
    );
    const picker = readFileSync(
      join(root, "tierListComposer/PlayerPicker.tsx"),
      "utf8",
    );
    const photo = readFileSync(
      join(root, "playerOfTheDayComposer/PhotoFrame.tsx"),
      "utf8",
    );
    const ba = readFileSync(
      join(root, "instagramComposer/BaMarkToggle.tsx"),
      "utf8",
    );
    const totwApp = readFileSync(
      join(root, "teamOfTheWeekComposer/TeamOfTheWeekComposerApp.tsx"),
      "utf8",
    );
    expect(tabs).toContain("Search composers");
    expect(tabs).toContain("jumpComposerMode");
    expect(tabs).toContain("Focus");
    expect(tabs).toContain("Fit");
    expect(tabs).toContain("Preview zoom");
    expect(tabs).toContain('"75"');
    expect(tabs).toContain("Zoom in post");
    expect(tabs).toContain("Zoom out post");
    expect(tabs).toContain("sc-unsaved");
    expect(hub).toContain("is-hud-focus");
    expect(hub).toContain("composerHotkeyAction");
    expect(hub).toContain("data-ba-corner");
    expect(grade).toContain("Photo look");
    expect(grade).not.toMatch(/aria-label="Photo grade"/);
    expect(pack).toContain("toSquareCanvas");
    expect(picker).not.toContain("Recently used");
    expect(picker).toContain("rememberComposerPlayer");
    expect(picker).not.toContain("rememberRecentPlayer");
    expect(picker).not.toContain("recentPickerPlayers");
    expect(picker).toContain("suggestedHeading");
    expect(picker).toContain("extraSuggestedHeading");
    expect(picker).toContain("sc-picker__suggested");
    expect(picker).toContain("sc-picker__suggested--dud");
    expect(picker).toContain("LIVE / IN GAME");
    expect(picker).toContain("sc-team__live");
    expect(photo).toContain("ArrowLeft");
    expect(photo).toContain("zoomFromWheelDelta");
    expect(ba).toContain("Top left");
    expect(ba).toContain("Bottom right");
    expect(ba).toContain("ComposerHudSelect");
    const lookToggle = readFileSync(
      join(root, "instagramComposer/ComposerLookToggle.tsx"),
      "utf8",
    );
    const namesToggle = readFileSync(
      join(root, "instagramComposer/ComposerNameStyleToggle.tsx"),
      "utf8",
    );
    const hudSelect = readFileSync(
      join(root, "instagramComposer/ComposerHudSelect.tsx"),
      "utf8",
    );
    expect(lookToggle).toContain("ComposerHudSelect");
    expect(lookToggle).toContain("Frames");
    expect(lookToggle).toContain("White");
    expect(lookToggle).toContain("Black");
    expect(lookToggle).toContain("None");
    expect(lookToggle).not.toContain("aria-pressed");
    expect(namesToggle).toContain("ComposerHudSelect");
    expect(hudSelect).toContain("sc-hud-select__trigger");
    expect(hudSelect).toContain("sc-hud-select__value");
    expect(hudSelect).toContain("sc-hud-select__menu");
    expect(hudSelect).toContain("visualViewport");
    expect(hudSelect).toContain("maxHeight");
    expect(sheet).toContain(".sc-hud-select__menu");
    const totwHud = readFileSync(
      join(root, "teamOfTheWeekComposer/TeamOfTheWeekComposerApp.tsx"),
      "utf8",
    );
    const totwPlusHud = readFileSync(
      join(root, "teamOfTheWeekPlusComposer/TeamOfTheWeekPlusComposerApp.tsx"),
      "utf8",
    );
    const shotHud = readFileSync(
      join(root, "shotChartComposer/ShotChartComposerApp.tsx"),
      "utf8",
    );
    expect(totwHud).toContain("Export pack");
    expect(totwPlusHud).toContain("Export pack");
    expect(shotHud).toContain("story: true");
    expect(shotHud).toContain("{ letterbox: false }");
    expect(shotHud).toContain("useComposerStatsSample");
    expect(shotHud).toContain("ComposerStatsSampleToggle");
    expect(shotHud).toContain("fetchRecentGames(next.playerId, sample)");
    expect(shotHud).toContain('simpleSet="week"');
    expect(shotHud).toContain("alwaysShowDates");
    expect(shotHud).toContain("includeFullSeason");
    expect(shotHud).toContain("seasonRange={fullSeasonRange()}");
    expect(shotHud).toContain("window: \"range\" as const");
    expect(shotHud).toContain("applyFilledShotChart");
    expect(shotHud).not.toContain("ComposerNightDate");
    expect(shotHud).toContain("ComposerHudExtras");
    expect(shotHud).toContain("ComposerNameStyleToggle");
    expect(shotHud).not.toContain('aria-label="Recent game"');
    expect(shotHud).toContain('label: "Both"');
    expect(shotHud).toContain('label: "Makes"');
    expect(shotHud).toContain('label: "Misses"');
    expect(shotHud).toContain('label: "Opponent"');
    expect(shotHud).toContain('label: "Zones"');
    expect(shotHud).toContain('label: "Legend"');
    const hotkeys = readFileSync(
      join(root, "instagramComposer/composerHotkeys.ts"),
      "utf8",
    );
    expect(hotkeys).toContain(".sc-hud-select");
    expect(hotkeys).toContain(".sc-hud-select__menu");
    expect(totwApp).toContain("nextEmptySlotIndex");
    expect(totwApp).toContain("confirmBlankPost");
    expect(totwApp).toContain("showComposerToast");
    expect(sheet).toContain("is-hud-focus");
    expect(sheet).toContain("data-ba-corner");
  });

  it("plots ESPN play-by-play shot coordinates on a full half-court", () => {
    const shotState = readFileSync(
      join(root, "shotChartComposer/shotChartState.ts"),
      "utf8",
    );
    const shotGraphic = readFileSync(
      join(root, "shotChartComposer/ShotChartGraphic.tsx"),
      "utf8",
    );
    const shotCanvas = readFileSync(
      join(root, "shotChartComposer/renderShotChartCanvas.ts"),
      "utf8",
    );
    expect(shotState).toContain("site.web.api.espn.com");
    expect(shotState).toContain("item.shootingPlay !== true");
    expect(shotState).toContain("isFreeThrow");
    expect(shotState).not.toContain("Math.random");
    expect(shotState).toContain("formatShotMatchup");
    expect(shotState).toContain("showOpponent: false");
    expect(shotState).toContain("applyFilledShotChart");
    expect(shotState).toContain("rangeWeekLine");
    expect(shotState).toContain("gamesInInclusiveRange");
    expect(shotGraphic).toContain("shotChartEmptyCourtLabel");
    expect(shotGraphic).toContain("shotChartBoardRects");
    expect(shotGraphic).toContain("shc-title-plate");
    expect(shotGraphic).toContain("shc-notch");
    expect(shotGraphic).toContain("shotChartPlayerLabel");
    expect(shotCanvas).toContain("shotChartBoardRects");
    expect(shotCanvas).toContain("paintHalfCourt");
    expect(shotCanvas).toContain("paintHeaderMetalField");
    expect(shotCanvas).toContain("drawBannerInterior");
    const shotLayout = readFileSync(
      join(root, "shotChartComposer/shotChartLayout.ts"),
      "utf8",
    );
    expect(shotLayout).toContain("COURT_VIEW_H_FT");
    expect(shotLayout).toContain("SHOT_COURT_GAP");
    const shotCss = readFileSync(
      join(root, "shotChartComposer/shotChartComposer.css"),
      "utf8",
    );
    expect(shotCss).toContain(".shc-title-plate");
    expect(shotCss).toContain(".shc-notch");
    const plotCss = readFileSync(
      join(root, "plotComposer/plotComposer.css"),
      "utf8",
    );
    const plotCanvas = readFileSync(
      join(root, "plotComposer/renderPlotCanvas.ts"),
      "utf8",
    );
    expect(shotCss).toContain("clip-path: inset(0 0 calc(100% - var(--header-h)) 0)");
    expect(shotCss).not.toMatch(
      /\.shc-board \{[^}]*composer-background-texture/,
    );
    expect(plotCss).toContain("repeating-linear-gradient");
    expect(plotCss).not.toMatch(
      /\.plt-board \{[^}]*composer-background-texture/,
    );
    expect(plotCanvas).toContain("paintCharcoalHairlineFloor");
  });

  it("keeps Stat card + POTD recs on finals and leaderboard rows name then photo then logo", () => {
    const picker = readFileSync(
      join(root, "tierListComposer/PlayerPicker.tsx"),
      "utf8",
    );
    const potdState = readFileSync(
      join(root, "playerOfTheDayComposer/playerOfTheDayState.ts"),
      "utf8",
    );
    const potdGraphic = readFileSync(
      join(root, "potdLeaderboardComposer/PotdLeaderboardGraphic.tsx"),
      "utf8",
    );
    const plbCss = readFileSync(
      join(root, "potdLeaderboardComposer/potdLeaderboardComposer.css"),
      "utf8",
    );
    const nights = readFileSync(
      join(root, "playerOfTheDayComposer/nightStandouts.ts"),
      "utf8",
    );
    const statCardState = readFileSync(
      join(root, "statCardComposer/statCardState.ts"),
      "utf8",
    );
    expect(statCardApp).toContain("completedNightRows");
    expect(statCardApp).toContain("fetchDudsInRange");
    expect(statCardApp).toContain("extraSuggestedHeading");
    expect(statCardApp).toContain('"Rough night"');
    expect(statCardApp).toContain("fillStatCardFromRoughNight");
    expect(statCardApp).toContain("fillPickedLastGame");
    expect(statCardApp).toContain("fromRoughNight");
    expect(statCardApp).toContain('recs === "rough-night"');
    expect(statCardApp).toContain("samePlayer");
    expect(statCardApp).toContain("fillSeq");
    expect(statCardApp).not.toContain("draft.playerId]);");
    expect(statCardApp).toContain("fillStatCardFromGame(current, game)");
    expect(statCardApp).toContain("applyHudStats");
    expect(statCardApp).toContain("commitHudStats");
    expect(statCardState).toContain("ensurePtsFirst");
    expect(statCardState).toContain("keepTovThenMin");
    expect(statCardState).toContain("NO_HIGH_PIP_KEYS");
    expect(statCardState).toMatch(/NO_HIGH_PIP_KEYS[\s\S]*"min"/);
    expect(statCardState).toContain("withAutoFillStatOrder");
    expect(statCardApp).not.toContain("filters=");
    expect(statCardApp).toContain("nightStandoutPickerRows(completedNightRows(rangeStandouts))");
    const dataAt = statCardApp.indexOf("data=");
    const onCardAt = statCardApp.indexOf("On-card stats");
    const boardAt = statCardApp.indexOf("board=");
    expect(dataAt).toBeGreaterThan(0);
    expect(onCardAt).toBeGreaterThan(dataAt);
    expect(onCardAt).toBeLessThan(boardAt);
    const hudSlots = statCardApp.slice(onCardAt, boardAt);
    expect(hudSlots).toContain("setStatCardLineKey");
    expect(hudSlots).toContain("removeStatCardLine");
    expect(hudSlots).toContain("addStatCardLine");
    expect(hudSlots).toContain("commitHudStats");
    expect(hudSlots).toContain("sc-stat-slots");
    const slotBlock = hudSlots.slice(
      0,
      hudSlots.indexOf('aria-label="Stat source"'),
    );
    expect(slotBlock).not.toContain("fillStats");
    const addAt = slotBlock.indexOf("sc-stat-slots__add");
    const firstSlotAt = slotBlock.indexOf("Stat ${index + 1}");
    expect(addAt).toBeGreaterThan(0);
    expect(addAt).toBeLessThan(firstSlotAt);
    expect(sheet).toContain(".sc-stat-slots");
    expect(picker).toContain('aria-label="Recs"');
    expect(picker).toContain("Standouts");
    expect(picker).toContain("Rough night");
    expect(picker).toContain('useState<"standouts" | "rough-night">');
    expect(picker).toContain("metaOverride || (isCurrent ? \"This slot\" : identity)");
    expect(picker).toContain('recs?: "standouts" | "rough-night"');
    expect(picker).toContain(
      'handlePick(id, showDudRecs ? "rough-night" : "standouts")',
    );
    expect(picker).not.toContain("isCurrent ? \"This slot\" : (metaOverride || identity)");
    expect(picker).not.toContain("showExtraSuggestedSection");
    expect(sheet).toContain(".sc-picker__recs");
    expect(sheet).not.toContain(
      ".sc-picker:has(.sc-picker__suggested--dud) .sc-picker__suggested:not(.sc-picker__suggested--dud)",
    );
    expect(coverApp).toContain("completedNightRows");
    expect(coverApp).toContain("fetchStandoutsInRange");
    expect(coverApp).toContain("useStatCoverDateRange");
    expect(coverApp).toContain("Cover + cards");
    expect(coverApp).toContain("story: true");
    expect(coverApp).toContain("hasCustomPhoto(current)");
    expect(coverApp).not.toContain("skippedHeadshots");
    expect(statCardApp).toContain("useStatCoverDateRange");
    expect(statCardApp).toContain("ComposerHudExtras");
    expect(coverApp).toContain("pickerOpen");
    expect(coverApp).not.toContain("if (!hydrated || !autoFill.current)");
    expect(coverApp).not.toContain("suggestedLoading={false}");
    expect(coverApp).not.toContain("fetchDudsInRange");
    expect(coverApp).not.toContain("extraSuggested");
    expect(potdState).toContain("isCompletedNightRow");
    expect(potdState).toContain("LIVE / IN GAME");
    expect(nights).toContain("espnEventIsFinal");
    expect(nights).toContain("espnEventIsLive");
    expect(nights).toContain("rankNightDuds");
    expect(nights).toContain("isHighTovNight");
    expect(nights).toContain("isStandoutOverRoughNight");
    expect(nights).not.toMatch(/eventIsPlayed[\s\S]*?state === "in"[\s\S]{0,80}return false/);
    expect(picker).toContain("LIVE / IN GAME");
    expect(picker).toContain(
      "players.filter((player) => !recIds.has(player.id))",
    );
    expect(sheet).toContain(".sc-picker__suggested--dud");
    expect(sheet).toContain(".sc-team.is-live");
    expect(sheet).toContain(".sc-team__live");
    expect(potdGraphic).toMatch(
      /plb-rank[\s\S]*plb-name-cell[\s\S]*plb-head[\s\S]*plb-pip[\s\S]*plb-wins/,
    );
    expect(plbCss).toMatch(
      /\.plb-board\.is-pips-on \.plb-row \{[\s\S]*118 \* var\(--u\)\) minmax\(0, 1fr\) calc\(70 \* var\(--u\)\) calc\(64 \* var\(--u\)\)/,
    );
    expect(plbCss).toContain("min-height: calc(78 * var(--u))");
    expect(plbCss).toContain("width: calc(62 * var(--u))");
    expect(plbCss).toContain("width: calc(56 * var(--u))");
    expect(plbCss).toContain(".plb-head.is-potd");
    expect(plbCss).not.toContain("rgba(245, 196, 0, 0.16)");
    expect(plbCss).not.toMatch(
      /inset calc\(4 \* var\(--u\)\) 0 0 var\(--plb-yellow\)/,
    );
    expect(potdGraphic).toContain('highlighted && entry.headshotUrl ? "is-potd"');
    const plbCanvas = readFileSync(
      join(root, "potdLeaderboardComposer/renderPotdLeaderboardCanvas.ts"),
      "utf8",
    );
    expect(plbCanvas).toContain("PLB_HEAD_RING");
    expect(plbCanvas).not.toContain("PLB_POTD_FILL");
  });

  it("pastes Ctrl+V into the last clicked photo slot, not only the last dragged", () => {
    const photoFrame = readFileSync(
      join(root, "playerOfTheDayComposer/PhotoFrame.tsx"),
      "utf8",
    );
    const compareApp = readFileSync(
      join(root, "compareComposer/CompareComposerApp.tsx"),
      "utf8",
    );
    const compareState = readFileSync(
      join(root, "compareComposer/compareState.ts"),
      "utf8",
    );
    const compareGraphic = readFileSync(
      join(root, "compareComposer/CompareGraphic.tsx"),
      "utf8",
    );
    expect(photoFrame).toContain("onActivate?: () => void");
    expect(photoFrame).toContain("onActivate?.()");
    expect(compareState).toContain("comparePasteSlotIndex");
    expect(compareApp).toContain("comparePasteSlotIndex(photoTarget, picker)");
    expect(compareApp).toContain("onActivate={setPhotoTarget}");
    expect(compareGraphic).toContain("onActivate={() => onActivate?.(side)}");
  });

  it("keeps Purple 2+3 as a lightsaber title-plate and BA rim", () => {
    const look = readFileSync(
      join(root, "instagramComposer/composerLook.ts"),
      "utf8",
    );
    expect(look).toContain('IDENTITY_PURPLE = "#7a00ff"');
    expect(look).toContain('IDENTITY_PURPLE_CORE = "#f4f7ff"');
    expect(look).toContain("PURPLE_FALLOFF_BLUR = 3");
    expect(sheet).toContain("--ba-purple-core: #f4f7ff");
    expect(sheet).toContain(".is-purple .pyr-title-plate");
    expect(sheet).toContain(".is-purple .composer-ba");
    expect(sheet).not.toContain(".is-purple .ig-slot");
    expect(sheet).not.toContain(".is-purple .totw-strip");
    expect(sheet).not.toContain(".is-purple .rl-strip");
    expect(sheet).not.toMatch(/\.is-purple \.pyr-cell \.pod-photo\s*\{[^}]*box-shadow/);
    const shotLayout = readFileSync(
      join(root, "shotChartComposer/shotChartLayout.ts"),
      "utf8",
    );
    expect(shotLayout).toContain("metalH");
    expect(shotLayout).toContain("SHOT_COURT_PAD_X");
  });

  it("fixes round-4 Cover fallback, carry, HUD clip, Save as, and status leak", () => {
    expect(coverApp).toContain("fetchCompletedStandoutsInRange");
    expect(coverApp).toContain("Tonight has no finals yet");
    expect(statCardApp).toContain("rememberComposerPlayer(playerId)");
    expect(quoteApp).toContain("rememberComposerPlayer(playerId)");
    expect(headlineApp).toContain("rememberComposerPlayer(playerId)");
    const night = readFileSync(
      join(root, "instagramComposer/composerNight.ts"),
      "utf8",
    );
    expect(night).toContain("completedNightRows(rows).length");
    const totwCss = readFileSync(
      join(root, "teamOfTheWeekComposer/teamOfTheWeekComposer.css"),
      "utf8",
    );
    expect(totwCss).toContain("calc(88 * var(--u))");
    const shotHud = readFileSync(
      join(root, "shotChartComposer/ShotChartComposerApp.tsx"),
      "utf8",
    );
    expect(shotHud).toContain('draft.window === "range"');
    expect(shotHud).toContain("Pick a player first.");
    expect(shotHud).toContain("rememberComposerPlayer");
    expect(composerSaves).toMatch(/<label className="sc-field">\s*Save as/);
    expect(composerSaves).not.toMatch(
      /sc-field sc-hud-full-only">\s*Save as/,
    );
    const libraryRemote = readFileSync(
      join(root, "lib/composerLibraryRemote.ts"),
      "utf8",
    );
    expect(libraryRemote).toContain("composerLibraryPullAttempted");
    expect(browserStorage).toContain("hydrateQuiet");
    const leaderBars = readFileSync(
      join(root, "leaderBarsComposer/LeaderBarsComposerApp.tsx"),
      "utf8",
    );
    expect(leaderBars).toMatch(/sc-stage__frame[\s\S]*className="sc-status"/);
    const mockTradeHud = readFileSync(
      join(root, "mockTradeComposer/MockTradeComposerApp.tsx"),
      "utf8",
    );
    expect(mockTradeHud).toContain("sc-toolbar__picks sc-hud-simple-keep");
    const injuryApp = readFileSync(
      join(root, "injuryComposer/InjuryComposerApp.tsx"),
      "utf8",
    );
    expect(injuryApp).toContain("injuryKickerForTeams");
    expect(sheet).toContain("minmax(220px, 1fr)");
    expect(sheet).toContain("overflow-wrap: anywhere");
    expect(sheet).toContain(".sc-root.is-hud-simple .sc-tabs__label");
    expect(sheet).toMatch(
      /@media \(max-width: 900px\)[\s\S]*\.sc-root\.is-hud-simple \.sc-tabs__label \{\s*display:\s*none/,
    );
    const presetSelect = readFileSync(
      join(root, "instagramComposer/TitlePresetSelect.tsx"),
      "utf8",
    );
    expect(presetSelect).toContain("ComposerHudSelect");
    expect(presetSelect).toContain("sc-field--preset");
  });

  it("fixes round-5 This-week fallback, Compare headshots, phone HUD, Picks lockup, and Simple chips", () => {
    const totwApp = readFileSync(
      join(root, "teamOfTheWeekComposer/TeamOfTheWeekComposerApp.tsx"),
      "utf8",
    );
    expect(totwApp).toContain("withThisWeekLastWeekFallback");
    expect(totwApp).toContain("THIS_WEEK_FALLBACK_STATUS");
    expect(totwApp).toContain("weekOfLine");
    expect(totwApp).toContain("sc-hud-simple-keep");
    const totwPlus = readFileSync(
      join(root, "teamOfTheWeekPlusComposer/TeamOfTheWeekPlusComposerApp.tsx"),
      "utf8",
    );
    expect(totwPlus).toContain("withThisWeekLastWeekFallback");
    const takeawaysCover = readFileSync(
      join(root, "takeawaysComposer/TakeawaysCoverComposerApp.tsx"),
      "utf8",
    );
    expect(takeawaysCover).toContain("withThisWeekLastWeekFallback");
    const compareState = readFileSync(
      join(root, "compareComposer/compareState.ts"),
      "utf8",
    );
    expect(compareState).toContain("player.headshotUrl || null");
    expect(sheet).not.toContain("max-height: 22vh");
    expect(sheet).toContain(".sc-root.is-hud-simple .sc-field--stamp");
    expect(sheet).toContain("text-overflow: ellipsis");
    const picksGraphic = readFileSync(
      join(root, "picksComposer/PicksGraphic.tsx"),
      "utf8",
    );
    expect(picksGraphic).toContain('recordLine !== "0-0-0"');
    expect(picksGraphic).toContain("const showRecord = Boolean(recordLine)");
    const potdApp = readFileSync(
      join(root, "playerOfTheDayComposer/PlayerOfTheDayComposerApp.tsx"),
      "utf8",
    );
    expect(potdApp).toContain("Add both to board");
    expect(potdApp).toContain("addNamedLeaderboardEntries(names)");
    expect(potdApp.split("addNamedLeaderboardEntries(names)").length - 1).toBe(
      1,
    );
    expect(potdApp.indexOf("Add both to board")).toBeLessThan(
      potdApp.indexOf('aria-label="Slots"'),
    );
    const shotHud = readFileSync(
      join(root, "shotChartComposer/ShotChartComposerApp.tsx"),
      "utf8",
    );
    expect(shotHud).not.toContain("ComposerNightDate");
    const quoteApp = readFileSync(
      join(root, "quoteComposer/QuoteComposerApp.tsx"),
      "utf8",
    );
    expect(quoteApp).toContain("tap a quote chip.");
    expect(quoteApp).toContain("showComposerToast");
    const rankedApp = readFileSync(
      join(root, "rankedLineupsComposer/RankedLineupsComposerApp.tsx"),
      "utf8",
    );
    expect(rankedApp).toContain('className="sc-hud-simple-keep"');
    expect(browserStorage).toContain("noteComposerUserEdit");
    expect(browserStorage).toContain("allowUnsavedPips");
    const injuryState = readFileSync(
      join(root, "injuryComposer/injuryState.ts"),
      "utf8",
    );
    expect(injuryState).toContain("gtdTeam");
  });

  it("lets Compare change players from Simple HUD and on-graphic overlays", () => {
    const compareHud = readFileSync(
      join(root, "compareComposer/CompareComposerApp.tsx"),
      "utf8",
    );
    const compareGraphic = readFileSync(
      join(root, "compareComposer/CompareGraphic.tsx"),
      "utf8",
    );
    const compareCss = readFileSync(
      join(root, "compareComposer/compareComposer.css"),
      "utf8",
    );
    expect(compareHud).toContain("Change left player");
    expect(compareHud).toContain("Change right player");
    expect(compareHud).toContain("Pick left player");
    expect(compareHud).toContain("Pick right player");
    expect(compareHud).toContain("openSidePicker");
    expect(compareGraphic).toContain("cmp-photo__hud");
    expect(compareCss).toContain(".cmp-photo__hud");
    expect(compareCss).toContain(".cmp-photo .pod-photo:not(.is-empty) .pod-photo__tools");
    expect(compareCss).toMatch(
      /\.cmp-photo \.pod-photo:not\(\.is-empty\) \.pod-photo__tools \{[\s\S]*?opacity:\s*1;[\s\S]*?pointer-events:\s*auto;/,
    );
    expect(compareCss).toContain(".cmp-board.is-exporting .cmp-photo__hud");
    expect(compareCss).toContain(".cmp-board.is-exporting .pod-photo__tools");
    expect(compareCss).not.toContain(".cmp-stat__side.is-lead .cmp-stat__val::after");
    expect(compareCss).not.toContain(".cmp-stat__side.is-lead .cmp-stat__unit");
    expect(compareCss).not.toContain(".cmp-stat__bar");
    expect(compareGraphic).not.toContain("cmp-stat__bars");
  });

  it("keeps Compare preview and PNG stats labels in sync and hides season-avg on Last game", () => {
    const compareCss = readFileSync(
      join(root, "compareComposer/compareComposer.css"),
      "utf8",
    );
    const compareGraphic = readFileSync(
      join(root, "compareComposer/CompareGraphic.tsx"),
      "utf8",
    );
    const compareCanvas = readFileSync(
      join(root, "compareComposer/renderCompareCanvas.ts"),
      "utf8",
    );
    const compareState = readFileSync(
      join(root, "compareComposer/compareState.ts"),
      "utf8",
    );
    expect(compareCss).not.toContain(
      ".cmp-board:not(.is-ba-off) .cmp-stats__label",
    );
    expect(compareGraphic).toContain("visibleCompareStatsLabel");
    expect(compareCanvas).toContain("visibleCompareStatsLabel");
    expect(compareCanvas).not.toContain('input.statsLabel || "STATS"');
    expect(compareState).toContain("isSeasonAverageStatsLabel");
  });

  it("fills Compare Regular current-season averages from ESPN, not last year", () => {
    const compareHud = readFileSync(
      join(root, "compareComposer/CompareComposerApp.tsx"),
      "utf8",
    );
    expect(compareHud).toContain("compareUsesLiveSeasonAverages");
    expect(compareHud).toContain("fetchRecentGames(id, sample, season)");
    expect(compareHud).toContain("averageLastGames");
  });

  it("keeps Pyramid as one editable title and Mock Trade Fill from ESPN reports", () => {
    const pyramidGraphic = readFileSync(
      join(root, "pyramidComposer/PyramidGraphic.tsx"),
      "utf8",
    );
    const pyramidCanvas = readFileSync(
      join(root, "pyramidComposer/renderPyramidCanvas.ts"),
      "utf8",
    );
    const pyramidCss = readFileSync(
      join(root, "pyramidComposer/pyramidComposer.css"),
      "utf8",
    );
    const mockApp = readFileSync(
      join(root, "mockTradeComposer/MockTradeComposerApp.tsx"),
      "utf8",
    );
    const mockNews = readFileSync(
      join(root, "mockTradeComposer/mockTradeNews.ts"),
      "utf8",
    );
    expect(pyramidGraphic).toContain('aria-label="Pyramid title"');
    expect(pyramidGraphic).toContain('aria-label="Brand label"');
    expect(pyramidGraphic).toContain("className=\"pyr-brand\"");
    expect(pyramidCanvas).toContain("paintObsidianField");
    expect(pyramidCanvas).toContain("PYR_PLATE");
    expect(pyramidCanvas).toContain("standingsBrandLabel");
    expect(pyramidCanvas).not.toContain('"/mvp-race-arena.jpg"');
    expect(pyramidCanvas).not.toContain("drawBannerInterior");
    expect(pyramidCanvas).not.toContain("paintPopHeadRim");
    expect(pyramidCanvas).not.toContain("paintGappedTopStroke");
    expect(pyramidGraphic).not.toContain("pyr-title-word");
    expect(pyramidGraphic).not.toContain("pyr-award-notch");
    expect(pyramidCanvas).not.toContain('fillText("PYRAMID"');
    expect(pyramidCss).not.toContain(".pyr-award-notch");
    expect(pyramidCss).toContain(".pyr-rows");
    expect(pyramidCss).toContain(".pyr-brand");
    expect(pyramidCss).toContain("#0a0a0d");
    expect(pyramidCss).toContain("object-fit: cover");
    expect(pyramidCss).toContain('src*="/coaches/65/"');
    expect(pyramidCss).toContain(".pod-photo.is-coach-stamp .pod-photo__img");
    expect(pyramidCss).toContain("object-fit: contain");
    expect(pyramidCss).not.toContain("object-position: 50% 100%");
    expect(pyramidCss).not.toContain('url("/mvp-race-arena.jpg")');
    expect(pyramidCss).toContain("overflow: hidden");
    expect(pyramidCss).not.toContain(
      ".pyr-cell .pod-photo.is-pop .pod-photo__surface",
    );
    expect(pyramidCss).toContain("#6a00e6");
    expect(pyramidCss).toContain(".pyr-cell.has-team");
    expect(pyramidCss).toContain(".pyr-cell.has-team .pod-photo");
    expect(pyramidCss).toContain(".pyr-cell__backdrop");
    expect(pyramidGraphic).toContain("pyr-cell__backdrop");
    expect(pyramidGraphic).toContain("TeamLogo");
    expect(pyramidGraphic).toContain("knockoutStamp");
    expect(pyramidCanvas).toContain("paintPyramidTeamFill");
    expect(pyramidCanvas).toContain("coverPanDraw");
    expect(pyramidCanvas).toContain("containPanDraw");
    expect(pyramidCanvas).toContain("knockoutCoachStampImage");
    expect(pyramidCanvas).toContain("drawCenteredLogo");
    const playerHeadshot = readFileSync(
      join(root, "tierListComposer/PlayerHeadshot.tsx"),
      "utf8",
    );
    expect(playerHeadshot).toContain("knockoutCoachStampImage");
    expect(playerHeadshot).toContain("is-coach-stamp");
    expect(playerHeadshot).toContain("containPanDraw");
    expect(pyramidCanvas).not.toContain("drawCoveredLogo");
    expect(pyramidCanvas).toContain("everyTeamLogoBackdrop");
    expect(pyramidCanvas).toContain("PYR_NAME_BAR_TOP");
    expect(pyramidCss).toContain("linear-gradient");
    expect(pyramidGraphic).not.toMatch(/<TeamLogo[\s\S]*\bcover\b/);
    expect(pyramidGraphic).toContain("ET_LOGO_FIT");
    expect(pyramidGraphic).toContain("cellFrom");
    expect(pyramidGraphic).toContain("cellTo");
    expect(pyramidCanvas).toContain("ET_LOGO_FIT");
    expect(pyramidCanvas).toContain("lift.alpha");
    expect(pyramidCss).toContain("135deg");
    expect(pyramidCss).toContain("--cell-from");
    expect(pyramidCss).toContain("opacity: 0.34");
    expect(pyramidCss).toContain("mix-blend-mode: screen");
    expect(pyramidCss).not.toContain("inset: 10%");
    expect(pyramidCss).not.toContain("38% 14%");
    expect(pyramidCss).toContain("color-mix");
    expect(pyramidCss).toContain("--pyr-brand-y");
    expect(pyramidCanvas).toContain("getTeam");
    expect(pyramidCss).toContain("pointer-events: none");
    expect(pyramidCss).toContain(".pyr-cell:hover .pod-photo:not(.is-empty) .pod-photo__tools");
    expect(pyramidCss).toContain(".pyr-board.is-exporting .pod-photo__tools");
    expect(pyramidCss).not.toContain(".pyr-board.is-exporting .pyr-cell__name");
    expect(pyramidCss).toContain("0.5 * var(--u)");
    expect(pyramidCss).toContain("radial-gradient");
    expect(pyramidCss).toContain("12 * var(--u)");
    expect(pyramidCanvas).toContain("scale * 0.5");
    expect(pyramidCanvas).toContain("PYR_FIELD_DOT");
    expect(pyramidCanvas).toContain("PYR_FIELD_GRID");
    expect(pyramidCss).toContain(".pyr-cell .pod-photo__zoom");
    expect(mockApp).toContain("Fill trade");
    expect(mockApp).toContain('"Pick player"');
    expect(mockApp).toContain("sc-hud-simple-keep");
    expect(mockApp).toContain("fetchReportedTrade");
    expect(mockNews).toContain("site.web.api.espn.com");
    expect(mockNews).toContain("parseReportedTradeHtml");
    expect(mockNews).toContain("parseGetLine");
    expect(mockNews).toContain("extractTradeStoryIds");
  });

  it("keeps circled BA off title boxes with equal top/right inset", () => {
    expect(sheet).toContain("--ba-size: 72");
    expect(sheet).toContain("--ba-inset: 22");
    expect(sheet).toContain("--ba-gap: 12");
    expect(sheet).toContain("--ba-clearance:");
    expect(sheet).toContain("top: calc(var(--ba-inset, 22) * var(--u))");
    expect(sheet).toContain("right: calc(var(--ba-inset, 22) * var(--u))");
    const pyramidCss = readFileSync(
      join(root, "pyramidComposer/pyramidComposer.css"),
      "utf8",
    );
    expect(pyramidCss).toContain(
      "width: calc(100% - 2 * var(--ba-clearance, 106) * var(--u))",
    );
    const smoCss = readFileSync(
      join(root, "sixthManOddsComposer/sixthManOddsComposer.css"),
      "utf8",
    );
    expect(smoCss).toContain(
      "padding: calc(22 * var(--u)) calc(var(--ba-clearance, 106) * var(--u))",
    );
    const rankedCss = readFileSync(
      join(root, "rankedLineupsComposer/rankedLineupsComposer.css"),
      "utf8",
    );
    expect(rankedCss).toContain(
      "width: calc(100% - 2 * var(--ba-clearance, 106) * var(--u))",
    );
    expect(sheet).toContain(
      "width: calc(100% - 2 * var(--ba-clearance, 106) * var(--u))",
    );
  });

  it("ships Mock Trade receive as one top-of-column fade kicker", () => {
    const mockGraphic = readFileSync(
      join(root, "mockTradeComposer/MockTradeGraphic.tsx"),
      "utf8",
    );
    const mockCss = readFileSync(
      join(root, "mockTradeComposer/mockTradeComposer.css"),
      "utf8",
    );
    const mockCanvas = readFileSync(
      join(root, "mockTradeComposer/renderMockTradeCanvas.ts"),
      "utf8",
    );
    const mockLayout = readFileSync(
      join(root, "mockTradeComposer/mockTradeLayout.ts"),
      "utf8",
    );
    expect(mockGraphic).toContain("mt-receive");
    expect(mockGraphic).toContain("mockTradeReceiveLabel");
    expect(mockGraphic).not.toContain("mt-gets");
    expect(mockGraphic).not.toMatch(/\bGETS\b/);
    expect(mockCss).toContain(".mt-receive");
    expect(mockCss).not.toContain(".mt-gets");
    expect(mockCanvas).toContain("mockTradeReceiveLabel");
    expect(mockCanvas).toContain("MT_RECEIVE_SIZE");
    expect(mockCanvas).not.toMatch(/\bGETS\b/);
    expect(mockLayout).toContain("MT_RECEIVE_H");
    expect(mockLayout).toContain("receive:");
  });

  it("packs Leader bars leftover into a full-bleed hero with punch type", () => {
    const layout = readFileSync(
      join(root, "leaderBarsComposer/leaderBarsLayout.ts"),
      "utf8",
    );
    const css = readFileSync(
      join(root, "leaderBarsComposer/leaderBarsComposer.css"),
      "utf8",
    );
    const graphic = readFileSync(
      join(root, "leaderBarsComposer/LeaderBarsGraphic.tsx"),
      "utf8",
    );
    const canvas = readFileSync(
      join(root, "leaderBarsComposer/renderLeaderBarsCanvas.ts"),
      "utf8",
    );
    const state = readFileSync(
      join(root, "leaderBarsComposer/leaderBarsState.ts"),
      "utf8",
    );
    expect(layout).not.toContain("LB_PHOTO_H");
    expect(layout).toContain("LB_ROW_H = 80");
    expect(css).not.toContain("flex: 0 0 33%");
    expect(css).toContain(".lb-hero");
    expect(css).toContain("font-size: calc(56 * var(--u))");
    expect(css).toContain("height: calc(36 * var(--u))");
    expect(graphic).toContain("PlayerNameFade");
    expect(graphic).toContain("leaderBarsLayout");
    expect(canvas).toContain("leaderBarsLayout");
    expect(canvas).toContain("drawPlayerNameFade");
    expect(state).toContain("namePlates: false");
    expect(state).toContain("visibleLeaderRows(rows, true)");
  });

  it("packs Leader split leftover into a full-bleed hero with punch type", () => {
    const layout = readFileSync(
      join(root, "leaderSplitComposer/leaderSplitLayout.ts"),
      "utf8",
    );
    const css = readFileSync(
      join(root, "leaderSplitComposer/leaderSplitComposer.css"),
      "utf8",
    );
    const graphic = readFileSync(
      join(root, "leaderSplitComposer/LeaderSplitGraphic.tsx"),
      "utf8",
    );
    const canvas = readFileSync(
      join(root, "leaderSplitComposer/renderLeaderSplitCanvas.ts"),
      "utf8",
    );
    const state = readFileSync(
      join(root, "leaderSplitComposer/leaderSplitState.ts"),
      "utf8",
    );
    const pack = readFileSync(
      join(root, "leaderSplitComposer/LeaderSplitComposerApp.tsx"),
      "utf8",
    );
    expect(layout).toContain("LS_LIST_PCT = 0.42");
    expect(css).not.toContain("space-evenly");
    expect(css).not.toContain(".ls-list-title");
    expect(css).toContain(".ls-title-plate");
    expect(css).toContain("font-size: calc(96 * var(--u))");
    expect(css).not.toContain("calc(170 * var(--u))");
    expect(css).toContain("calc(114 * var(--u))");
    expect(css).toContain("calc(38 * var(--u))");
    expect(css).toContain("white-space: pre-wrap");
    expect(graphic).not.toContain("ls-list-title");
    expect(graphic).not.toContain("ls-kicker");
    expect(graphic).toContain("ls-title-plate");
    expect(graphic).toContain("leaderSplitRowName");
    expect(canvas).not.toContain("min(56");
    expect(canvas).toContain("leaderSplitLayout");
    expect(state).toContain("leaderSplitVisibleEntries");
    expect(state).toContain("namePlates: true");
    expect(pack).toContain("squareLetterbox: false");
  });

  it("ships a graphic-only split board with ESPN fill and an extended highlight row", () => {
    const layout = readFileSync(
      join(root, "splitBoardComposer/splitBoardLayout.ts"),
      "utf8",
    );
    const css = readFileSync(
      join(root, "splitBoardComposer/splitBoardComposer.css"),
      "utf8",
    );
    const graphic = readFileSync(
      join(root, "splitBoardComposer/SplitBoardGraphic.tsx"),
      "utf8",
    );
    const canvas = readFileSync(
      join(root, "splitBoardComposer/renderSplitBoardCanvas.ts"),
      "utf8",
    );
    const state = readFileSync(
      join(root, "splitBoardComposer/splitBoardState.ts"),
      "utf8",
    );
    const pack = readFileSync(
      join(root, "splitBoardComposer/SplitBoardComposerApp.tsx"),
      "utf8",
    );
    expect(layout).toContain("SB_LIST_PCT = 0.56");
    expect(layout).toContain("SB_EXTEND = 108");
    expect(layout).toContain("splitBoardRowParts");
    expect(layout).not.toContain("SB_LOGO_OVERHANG");
    expect(css).toContain(".sb-row.is-hot");
    expect(css).toContain(".sb-logo-badge");
    expect(css).toContain(".sb-ba-lockup");
    expect(css).not.toContain("Boost post");
    expect(css).not.toContain("For you");
    expect(state).toContain("MOST EFFICIENT");
    expect(graphic).toContain("splitBoardBarFill");
    expect(graphic).toContain("aria-label=\"Split board graphic\"");
    expect(canvas).toContain("splitBoardLayout");
    expect(canvas).toContain("paintLeaderPhoto");
    expect(canvas).toContain("paintLogoBadge");
    expect(canvas).not.toContain("paintLeaderBa");
    expect(state).toContain('DEFAULT_SPLIT_BOARD_TITLE = "RIM FINISHERS"');
    expect(state).toContain('metric: "fgPct"');
    expect(pack).toContain("fillBoard({ metric })");
    expect(pack).toContain("listSeasonLeaders");
    expect(pack).not.toContain("Instagram");
  });

  it("ships a graphic-only 6MOY odds board with even rows and no invented odds", () => {
    const layout = readFileSync(
      join(root, "sixthManOddsComposer/sixthManOddsLayout.ts"),
      "utf8",
    );
    const css = readFileSync(
      join(root, "sixthManOddsComposer/sixthManOddsComposer.css"),
      "utf8",
    );
    const graphic = readFileSync(
      join(root, "sixthManOddsComposer/SixthManOddsGraphic.tsx"),
      "utf8",
    );
    const canvas = readFileSync(
      join(root, "sixthManOddsComposer/renderSixthManOddsCanvas.ts"),
      "utf8",
    );
    const state = readFileSync(
      join(root, "sixthManOddsComposer/sixthManOddsState.ts"),
      "utf8",
    );
    const pack = readFileSync(
      join(root, "sixthManOddsComposer/SixthManOddsComposerApp.tsx"),
      "utf8",
    );
    expect(layout).toContain("SMO_HEADER =");
    expect(layout).toContain("SMO_PAD_BOTTOM");
    expect(layout).toContain("sixthManOddsLockup");
    expect(css).toContain('url("/composer-background-texture.png")');
    expect(css).toContain(".smo-lockup");
    expect(css).toContain(".smo-row");
    expect(css).not.toContain(".smo-row.is-hot");
    expect(css).toContain("font-variant: small-caps");
    expect(css).toContain("font-variant-numeric: tabular-nums");
    expect(css).not.toContain("border-radius: 50%;\n  appearance");
    expect(css).not.toContain("Boost post");
    expect(css).not.toContain("For you");
    expect(css).toContain(".smo-board.is-exporting .pod-photo__pick");
    expect(css).toContain(".smo-mug-mark");
    expect(graphic).toContain('aria-label="6MOY odds graphic"');
    expect(graphic).toContain("smo-mug-mark");
    expect(graphic).toContain("sixthManOddsLayout");
    expect(graphic).toContain("smo-lockup");
    expect(canvas).toContain("sixthManOddsLayout");
    expect(canvas).toContain("sixthManOddsLockup");
    expect(canvas).toContain("FIELD_TEXTURE_SRC");
    expect(canvas).toContain("paintStuddedCharcoal");
    expect(canvas).toContain("paintLeaderPhoto");
    expect(canvas).toContain("SMO_MUG_MARK");
    expect(canvas).toContain("paintTeamLogo");
    expect(state).toContain('DEFAULT_SIXTH_MAN_TITLE = "6MOY ODDS"');
    expect(state).toContain("SMO_ROW_MAX = 10");
    expect(pack).toContain('"9"');
    expect(pack).toContain('"10"');
    expect(state).toContain("odds: \"\"");
    expect(state).toContain("isSixthManDepth");
    expect(pack).toContain("listSixthManLeaders");
    expect(pack).toContain("includeCoaches={false}");
    expect(pack).not.toContain("Instagram");
  });

  it("ships a graphic-only MVP race board with even rows and a small-caps date line", () => {
    const layout = readFileSync(
      join(root, "mvpRaceComposer/mvpRaceLayout.ts"),
      "utf8",
    );
    const css = readFileSync(
      join(root, "mvpRaceComposer/mvpRaceComposer.css"),
      "utf8",
    );
    const graphic = readFileSync(
      join(root, "mvpRaceComposer/MvpRaceGraphic.tsx"),
      "utf8",
    );
    const canvas = readFileSync(
      join(root, "mvpRaceComposer/renderMvpRaceCanvas.ts"),
      "utf8",
    );
    const state = readFileSync(
      join(root, "mvpRaceComposer/mvpRaceState.ts"),
      "utf8",
    );
    const pack = readFileSync(
      join(root, "mvpRaceComposer/MvpRaceComposerApp.tsx"),
      "utf8",
    );
    expect(layout).toContain("MR_HEADER =");
    expect(layout).toContain("MR_TITLE_DATE_GAP");
    expect(layout).toContain("MR_DATE_STACK_GAP");
    expect(layout).toContain("MR_TITLE_CLEAR");
    expect(layout).toContain('MR_FIELD = "#0A0A0D"');
    expect(layout).toContain('MR_RANK_GOLD = "#F5C542"');
    expect(css).toContain("#0a0a0d");
    expect(css).toContain("#f5c542");
    expect(css).toContain(".mr-date");
    expect(css).toContain("font-variant: small-caps");
    expect(css).toContain("var(--mr-rank");
    expect(css).not.toContain("border-radius: calc(18 * var(--u))");
    expect(css).not.toContain('url("/mvp-race-arena.jpg")');
    expect(css).not.toContain(".mr-pill");
    expect(css).not.toContain(".mr-mark");
    expect(css).not.toContain(".mr-flare");
    expect(css).toContain("object-fit: cover");
    expect(css).toContain('src*="/coaches/65/"');
    expect(css).not.toContain("object-position: 50% 100%");
    expect(css).toContain(".mr-board.is-exporting .pod-photo__pick");
    expect(css).not.toContain(".mr-diamond");
    expect(css).not.toContain("Boost post");
    expect(css).not.toContain("For you");
    expect(graphic).toContain('aria-label="MVP race graphic"');
    expect(graphic).toContain("mvpRaceLayout");
    expect(graphic).not.toContain("mr-pill");
    expect(graphic).not.toContain("mr-mark");
    expect(graphic).not.toContain("mr-flare");
    expect(graphic).not.toContain("mr-diamond");
    expect(canvas).toContain("mvpRaceLayout");
    expect(canvas).toContain("paintObsidianField");
    expect(canvas).toContain("paintCutoutPhoto");
    expect(canvas).toContain("coverPanDraw");
    expect(canvas).toContain("MR_FIELD");
    expect(canvas).toContain("mvpRacePlateInk");
    expect(canvas).toContain("mvpRaceLastFit");
    expect(canvas).not.toContain("paintDatePill");
    expect(canvas).not.toContain("paintMetalText");
    expect(canvas).not.toContain("MR_ARENA_SRC");
    expect(canvas).not.toContain("mvpRacePillParts");
    expect(canvas).not.toContain("paintDiamond");
    expect(state).toContain('DEFAULT_MVP_RACE_TITLE = "RACE TO THE MVP"');
    expect(state).toContain("MR_ROW_MAX = 10");
    expect(state).toContain("MR_ROW_DEFAULT = 3");
    expect(state).toContain("mvpRacePlateInk");
    expect(state).toContain("mvpRaceLastFit");
    expect(state).toContain("y: 1");
    expect(layout).toContain("MR_RADIUS = 3");
    expect(graphic).toContain("mvpRaceRankSize");
    expect(pack).toContain('"10"');
    expect(pack).toContain("includeCoaches");
    expect(pack).not.toContain("Instagram");
  });

  it("ships a graphic-only two-team starting-five lineup compare", () => {
    const layout = readFileSync(
      join(root, "lineupCompareComposer/lineupCompareLayout.ts"),
      "utf8",
    );
    const css = readFileSync(
      join(root, "lineupCompareComposer/lineupCompareComposer.css"),
      "utf8",
    );
    const graphic = readFileSync(
      join(root, "lineupCompareComposer/LineupCompareGraphic.tsx"),
      "utf8",
    );
    const canvas = readFileSync(
      join(root, "lineupCompareComposer/renderLineupCompareCanvas.ts"),
      "utf8",
    );
    const state = readFileSync(
      join(root, "lineupCompareComposer/lineupCompareState.ts"),
      "utf8",
    );
    const pack = readFileSync(
      join(root, "lineupCompareComposer/LineupCompareComposerApp.tsx"),
      "utf8",
    );
    expect(layout).toContain("lineupCompareLayout");
    expect(layout).toContain("lineupComparePlateTypeLayout");
    expect(layout).toContain("LC_TITLE_CLEAR");
    expect(layout).toContain("LC_SUB_LINE");
    expect(layout).toContain("LC_SUB_FIT");
    expect(css).toContain('url("/composer-background-texture.png")');
    expect(css).toContain(".lc-card.has-team");
    expect(css).toContain("word-spacing");
    expect(css).toContain("white-space: pre-wrap");
    expect(css).toContain(".lc-sub");
    expect(css).toContain("--lc-plate-sub");
    expect(css).toContain("--lc-num-h");
    expect(css).toContain("--lc-sub-line");
    expect(css).not.toContain(".lc-kicker-logo");
    expect(css).toContain(".lc-board.is-exporting .pod-photo__pick");
    expect(css).not.toContain("Boost post");
    expect(css).not.toContain("For you");
    expect(graphic).toContain('aria-label="Lineup compare graphic"');
    expect(canvas).toContain("lineupCompareLayout");
    expect(canvas).toContain("drawCoveredLogo");
    expect(state).toContain("DEFAULT_LINEUP_COMPARE_TITLE");
    expect(state).toContain("BEST-OF-7");
    expect(state).toContain("setLineupCompareSideTeam");
    expect(state).toContain("lineupCompareDisplayedKicker");
    expect(state).toContain("subtitle");
    expect(graphic).toContain("lc-sub");
    expect(graphic).toContain("lc-sub-face");
    expect(graphic).not.toContain("lc-kicker-logo");
    expect(canvas).toContain("plate.sub");
    expect(canvas).toContain("lineupComparePlateTypeLayout");
    expect(canvas).toContain("paintPlateText");
    expect(canvas).toContain("LC_SUB_WEIGHT");
    expect(canvas).not.toContain("globalAlpha = 0.42");
    expect(pack).toContain("Fill A starters");
    expect(pack).toContain("Players per row");
    expect(pack).toContain("setLineupCompareSlotCount");
    expect(css).toContain("--lc-cols");
    expect(layout).toContain("clampLineupCompareSlotCount");
    expect(pack).toContain("includeCoaches");
    expect(pack).not.toContain("Instagram");
  });

  it("shares one layout so Fit 560 preview matches the exported PNG", () => {
    const dualLayout = readFileSync(
      join(root, "dualRanksComposer/dualRanksLayout.ts"),
      "utf8",
    );
    const dualGraphic = readFileSync(
      join(root, "dualRanksComposer/DualRanksGraphic.tsx"),
      "utf8",
    );
    const dualCanvas = readFileSync(
      join(root, "dualRanksComposer/renderDualRanksCanvas.ts"),
      "utf8",
    );
    const gridLayout = readFileSync(
      join(root, "gridComposer/gridLayout.ts"),
      "utf8",
    );
    const gridGraphic = readFileSync(
      join(root, "gridComposer/GridGraphic.tsx"),
      "utf8",
    );
    const gridCanvas = readFileSync(
      join(root, "gridComposer/renderGridCanvas.ts"),
      "utf8",
    );
    const gridCss = readFileSync(
      join(root, "gridComposer/gridComposer.css"),
      "utf8",
    );
    const dualCss = readFileSync(
      join(root, "dualRanksComposer/dualRanksComposer.css"),
      "utf8",
    );
    const takeawaysState = readFileSync(
      join(root, "takeawaysComposer/takeawaysState.ts"),
      "utf8",
    );
    const barsLayout = readFileSync(
      join(root, "leaderBarsComposer/leaderBarsLayout.ts"),
      "utf8",
    );
    const paint = readFileSync(
      join(root, "leaderboardComposer/leaderboardPaint.ts"),
      "utf8",
    );
    const shotLayout = readFileSync(
      join(root, "shotChartComposer/shotChartLayout.ts"),
      "utf8",
    );
    const shotCanvas = readFileSync(
      join(root, "shotChartComposer/renderShotChartCanvas.ts"),
      "utf8",
    );
    const playInCanvas = readFileSync(
      join(root, "playInComposer/renderPlayInCanvas.ts"),
      "utf8",
    );
    const mockCanvas = readFileSync(
      join(root, "mockTradeComposer/renderMockTradeCanvas.ts"),
      "utf8",
    );
    const rankedCss = readFileSync(
      join(root, "rankedLineupsComposer/rankedLineupsComposer.css"),
      "utf8",
    );
    const photoCss = readFileSync(
      join(root, "playerOfTheDayComposer/playerOfTheDayComposer.css"),
      "utf8",
    );
    expect(dualLayout).toContain("export const dualRanksLayout");
    expect(dualGraphic).toContain("dualRanksLayout");
    expect(dualCanvas).toContain("dualRanksLayout");
    expect(gridLayout).toContain("export const gridCellRect");
    expect(gridGraphic).toContain("gridCellRect");
    const gridApp = readFileSync(
      join(root, "gridComposer/GridComposerApp.tsx"),
      "utf8",
    );
    expect(gridApp).toContain('main className="sc-stage"');
    expect(gridApp).toContain("sc-stage__frame");
    expect(sheet).toContain("justify-self: center");
    expect(sheet).toContain(".sc-composer > .sc-stage__board");
    const composerApps = readdirSync(root, { recursive: true })
      .map(String)
      .filter((path) => path.endsWith("ComposerApp.tsx"));
    expect(composerApps.length).toBeGreaterThan(20);
    for (const path of composerApps) {
      const source = readFileSync(join(root, path), "utf8");
      expect(source, path).toContain('main className="sc-stage"');
      expect(source, path).toContain("sc-stage__frame");
    }
    expect(gridGraphic).toContain("gp-cell__accent");
    expect(gridGraphic).toContain("gp-cell__copy");
    expect(gridCanvas).toContain("gridCellRect");
    expect(gridCanvas).not.toContain("globalAlpha = 0.22");
    expect(gridCss).toContain(
      ".gp-cell:hover .pod-photo:not(.is-empty) .pod-photo__tools",
    );
    expect(gridCss).toContain(".gp-cell:hover .gp-cell__add-line");
    expect(gridCss).toContain("--gp-name-fade");
    expect(gridCss).toContain("rgba(0, 0, 0, 0.98) 0%");
    expect(gridCss).toContain("min-height: calc(148 * var(--u))");
    expect(gridCss).toContain("calc(1 * var(--u)) calc(1.2 * var(--u)) 0 rgba(0, 0, 0, 0.92)");
    expect(gridCanvas).toContain("paintNameFadeRect");
    expect(gridCanvas).toContain("strokeText");
    expect(gridCanvas).toContain("148 * s");
    expect(dualCss).toContain("text-overflow: clip");
    expect(takeawaysState).toContain("filter(takeawaysCardOccupied)");
    expect(takeawaysState).not.toContain("exporting ? slots.filter");
    expect(barsLayout).toContain("export const leaderBarsRowCols");
    expect(paint).toContain("leaderBarsRowCols");
    expect(paint).toContain("abbreviateOverflowName");
    expect(shotLayout).toContain("export const shotZoneCells");
    expect(shotCanvas).toContain("shotZoneCells");
    expect(shotCanvas).toContain("rgba(28, 28, 28, 0.92)");
    expect(playInCanvas).toContain("innerFrameRect");
    expect(playInCanvas).not.toContain("#7eb6ff");
    expect(playInCanvas).toContain('fillStyle = "rgba(255,255,255,0.22)"');
    expect(mockCanvas).toContain("rgba(8, 10, 14, 0.92)");
    expect(rankedCss).not.toContain(
      ".rl-board.is-exporting .rl-strip:has(.pod-photo.is-empty)",
    );
    expect(photoCss).toContain(".is-exporting .pod-photo__pick");
    const smoLayout = readFileSync(
      join(root, "sixthManOddsComposer/sixthManOddsLayout.ts"),
      "utf8",
    );
    const smoGraphic = readFileSync(
      join(root, "sixthManOddsComposer/SixthManOddsGraphic.tsx"),
      "utf8",
    );
    const smoCanvas = readFileSync(
      join(root, "sixthManOddsComposer/renderSixthManOddsCanvas.ts"),
      "utf8",
    );
    expect(smoLayout).toContain("export const sixthManOddsLayout");
    expect(smoGraphic).toContain("sixthManOddsLayout");
    expect(smoCanvas).toContain("sixthManOddsLayout");
  });

  it("ships site-bugs 1–9: leftover post, roster wait, last-night clock, HUD wrap, period names, play title, one shot date, library auth, mock toast", () => {
    const everyTeam = readFileSync(
      join(root, "everyTeamComposer/EveryTeamComposerApp.tsx"),
      "utf8",
    );
    const statApp = readFileSync(
      join(root, "statCardComposer/StatCardComposerApp.tsx"),
      "utf8",
    );
    const headlineHud = readFileSync(
      join(root, "headlineComposer/HeadlineComposerApp.tsx"),
      "utf8",
    );
    const dualGraphic = readFileSync(
      join(root, "dualRanksComposer/DualRanksGraphic.tsx"),
      "utf8",
    );
    const splitGraphic = readFileSync(
      join(root, "leaderSplitComposer/LeaderSplitGraphic.tsx"),
      "utf8",
    );
    const splitCss = readFileSync(
      join(root, "leaderSplitComposer/leaderSplitComposer.css"),
      "utf8",
    );
    const landingHub = readFileSync(join(root, "lib/landingHub.ts"), "utf8");
    const landingPage = readFileSync(
      join(root, "components/LandingPage.tsx"),
      "utf8",
    );
    const app = readFileSync(join(root, "App.tsx"), "utf8");
    const shotHud = readFileSync(
      join(root, "shotChartComposer/ShotChartComposerApp.tsx"),
      "utf8",
    );
    const libraryRemote = readFileSync(
      join(root, "lib/composerLibraryRemote.ts"),
      "utf8",
    );
    const mockApp = readFileSync(
      join(root, "mockTradeComposer/MockTradeComposerApp.tsx"),
      "utf8",
    );
    const mockNews = readFileSync(
      join(root, "mockTradeComposer/mockTradeNews.ts"),
      "utf8",
    );
    expect(sheet).not.toContain("max-height: 22vh");
    expect(sheet).toContain(".sc-hud-fill");
    expect(sheet).toContain(".sc-tabs__more");
    expect(sheet).toContain(".sc-root.is-hud-simple .sc-stage");
    expect(sheet).toContain("contents boxes ignore `order`");
    expect(sheet).toContain("overflow-wrap: anywhere");
    expect(everyTeam).toContain("await loadEveryTeamRosters()");
    expect(everyTeam).toContain("disabled={postingLocked}");
    expect(everyTeam).toContain("previousSeason(season)");
    expect(statApp).toContain("night.setDate(yesterday)");
    expect(statApp).toContain("lastNightRange()");
    expect(headlineHud).toContain("night.setDate(night.yesterdayIso)");
    expect(dualGraphic).toContain("fitDualRankName");
    expect(splitGraphic).toContain("fitLeaderSplitName");
    expect(splitGraphic).toContain("leaderSplitRowName");
    expect(splitCss).toContain("text-overflow: clip");
    expect(splitCss).toContain("white-space: pre-wrap");
    expect(landingHub).toContain("export const gameAppDocumentTitle");
    expect(landingPage).toContain("gameAppDocumentTitle");
    expect(app).toContain("gameAppDocumentTitle");
    expect(shotHud).not.toContain('aria-label="Recent game"');
    expect(shotHud).toContain(
      'next.window === "last-game" ? "" : next.nightDate',
    );
    expect(libraryRemote).toContain("peekCachedAccountLinked");
    expect(libraryRemote).not.toMatch(/if \(options\.force\)/);
    expect(mockApp).toContain("No current ESPN trade story");
    expect(mockNews).toContain("ESPN_ATHLETE_NEWS_URL");
  });

  it("pages POTD Leaderboard overflow with HUD chips, swipe, and linked exports", () => {
    const plbApp = readFileSync(
      join(root, "potdLeaderboardComposer/PotdLeaderboardComposerApp.tsx"),
      "utf8",
    );
    const plbGraphic = readFileSync(
      join(root, "potdLeaderboardComposer/PotdLeaderboardGraphic.tsx"),
      "utf8",
    );
    const plbCss = readFileSync(
      join(root, "potdLeaderboardComposer/potdLeaderboardComposer.css"),
      "utf8",
    );
    const plbCanvas = readFileSync(
      join(root, "potdLeaderboardComposer/renderPotdLeaderboardCanvas.ts"),
      "utf8",
    );
    const plbExport = readFileSync(
      join(root, "potdLeaderboardComposer/exportPotdLeaderboardPng.ts"),
      "utf8",
    );
    const plbState = readFileSync(
      join(root, "potdLeaderboardComposer/potdLeaderboardState.ts"),
      "utf8",
    );
    expect(plbState).toContain("packLeaderboardPages");
    expect(plbState).toContain("withLeaderboardPage");
    expect(plbState).toMatch(/addLeaderboardEntry[\s\S]*wins = 1/);
    expect(plbState).not.toContain("rankLeaderboard(entries).filter");
    expect(plbApp).toContain("leaderboardPageCount(next) - 1");
    expect(plbCanvas).toContain("packLeaderboardPages(input.entries)");
    expect(plbApp).toContain('aria-label="Leaderboard page"');
    expect(plbApp).toContain("sc-hud-simple-keep");
    expect(plbApp).toContain("Clear blanks");
    expect(plbApp).toContain("clearBlankLeaderboardEntries");
    expect(plbGraphic).toContain("is-unnamed");
    expect(plbCss).toContain(".plb-row.is-unnamed .plb-remove");
    expect(plbCss).not.toContain("translate(100%, -50%)");
    // Retrigger Pages: row × offset is CSS-only and must stay off the win total.
    expect(plbCss).toContain("right: calc(-72 * var(--u))");
    expect(plbCss).toMatch(/\.plb-list \{[\s\S]*?overflow:\s*visible/);
    expect(plbApp).toContain("exportPotdLeaderboardPack");
    expect(plbGraphic).toContain("packLeaderboardPages");
    expect(plbGraphic).toContain("plb-swipe");
    expect(plbCss).toContain(".plb-swipe");
    expect(plbCanvas).toContain("paintSwipeCue");
    expect(plbCanvas).toContain('fillText("SWIPE"');
    expect(plbExport).toContain("withLeaderboardPage");
    expect(plbExport).toContain("leaderboardPageCount");
    expect(plbExport).toContain("downloadZip");
    expect(plbExport).toContain("input.pageIndex");
    expect(plbExport).toContain("-pages.zip");
    expect(plbExport).toContain("-pack.zip");
    expect(plbApp).toContain("pageIndex: safePage");
  });
});
