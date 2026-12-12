import { describe, expect, it } from "vitest";
import {
  composerHref,
  readComposerMode,
} from "./composerMode";
import { COMPOSER_TAB_GROUPS } from "./ComposerTabs";

describe("composer mode", () => {
  it("keeps `/` on standings", () => {
    expect(readComposerMode("", "/")).toBe("standings");
    expect(readComposerMode("?hub=rankings", "/")).toBe("standings");
    expect(composerHref("standings")).toBe("/");
  });

  it("opens the tier list from path or query", () => {
    expect(readComposerMode("", "/tier-list")).toBe("tier");
    expect(readComposerMode("", "/tiers")).toBe("tier");
    expect(readComposerMode("?composer=tier", "/")).toBe("tier");
    expect(composerHref("tier")).toBe("/tier-list");
  });

  it("opens the every-team grid from path or query", () => {
    expect(readComposerMode("", "/every-team")).toBe("every-team");
    expect(readComposerMode("", "/by-team")).toBe("every-team");
    expect(readComposerMode("?composer=every-team", "/")).toBe("every-team");
    expect(readComposerMode("?composer=by-team", "/")).toBe("every-team");
    expect(composerHref("every-team")).toBe("/every-team");
  });

  it("opens player of the day from path or query", () => {
    expect(readComposerMode("", "/player-of-the-day")).toBe("player-of-the-day");
    expect(readComposerMode("", "/potd")).toBe("player-of-the-day");
    expect(readComposerMode("?composer=player-of-the-day", "/")).toBe(
      "player-of-the-day",
    );
    expect(composerHref("player-of-the-day")).toBe("/player-of-the-day");
  });

  it("opens the POTD leaderboard next to player of the day", () => {
    expect(readComposerMode("", "/potd-leaderboard")).toBe("potd-leaderboard");
    expect(readComposerMode("", "/leaderboard")).toBe("potd-leaderboard");
    expect(readComposerMode("?composer=potd-leaderboard", "/")).toBe(
      "potd-leaderboard",
    );
    expect(readComposerMode("", "/potd")).toBe("player-of-the-day");
    expect(composerHref("potd-leaderboard")).toBe("/potd-leaderboard");
  });

  it("opens team of the week from path or query", () => {
    expect(readComposerMode("", "/team-of-the-week")).toBe("team-of-the-week");
    expect(readComposerMode("", "/totw")).toBe("team-of-the-week");
    expect(readComposerMode("?composer=team-of-the-week", "/")).toBe(
      "team-of-the-week",
    );
    expect(readComposerMode("?composer=totw", "/")).toBe("team-of-the-week");
    expect(composerHref("team-of-the-week")).toBe("/team-of-the-week");
  });

  it("opens the plus composer from a separate path", () => {
    expect(readComposerMode("", "/team-of-the-week-plus")).toBe(
      "team-of-the-week-plus",
    );
    expect(readComposerMode("", "/totw-plus")).toBe("team-of-the-week-plus");
    expect(readComposerMode("?composer=totw-plus", "/")).toBe(
      "team-of-the-week-plus",
    );
    expect(readComposerMode("", "/team-of-the-week")).toBe("team-of-the-week");
    expect(readComposerMode("?composer=totw", "/team-of-the-week-plus")).toBe(
      "team-of-the-week-plus",
    );
    expect(composerHref("team-of-the-week-plus")).toBe(
      "/team-of-the-week-plus",
    );
  });

  it("groups hub tabs as Rankings, Night / week / stats, and News", () => {
    expect(COMPOSER_TAB_GROUPS.map((group) => group.label)).toEqual([
      "Rankings",
      "Night / week / stats",
      "News",
    ]);
    expect(COMPOSER_TAB_GROUPS[0]!.tabs.map((tab) => tab.mode)).toEqual([
      "standings",
      "tier",
      "every-team",
      "pyramid",
      "6moy-odds",
      "mvp-race",
      "plot",
      "ranked-lineups",
      "lineup",
      "lineup-compare",
      "leader-bars",
      "leader-split",
      "split-board",
      "dual-ranks",
    ]);
    expect(COMPOSER_TAB_GROUPS[1]!.tabs.map((tab) => tab.mode)).toEqual([
      "stat-card",
      "stat-card-cover",
      "takeaways-cover",
      "takeaways-card",
      "compare",
      "quad",
      "scratch",
      "player-of-the-day",
      "potd-leaderboard",
      "team-of-the-week",
      "team-of-the-week-plus",
      "shot-chart",
      "picks",
    ]);
    expect(COMPOSER_TAB_GROUPS[2]!.tabs.map((tab) => tab.mode)).toEqual([
      "headline",
      "poster-news",
      "quote",
      "mock-trade",
      "play-in",
      "injury",
      "schedule",
    ]);
    const modes = COMPOSER_TAB_GROUPS.flatMap((group) =>
      group.tabs.map((tab) => tab.mode),
    );
    expect(new Set(modes).size).toBe(modes.length);
    expect(modes).toHaveLength(34);
  });

  it("opens pyramid and headline from path or query", () => {
    expect(readComposerMode("", "/pyramid")).toBe("pyramid");
    expect(readComposerMode("?composer=pyramid", "/")).toBe("pyramid");
    expect(composerHref("pyramid")).toBe("/pyramid");
    expect(readComposerMode("", "/headline")).toBe("headline");
    expect(readComposerMode("", "/hot-take")).toBe("headline");
    expect(readComposerMode("?composer=headline", "/")).toBe("headline");
    expect(composerHref("headline")).toBe("/headline");
  });

  it("opens lineup, compare, quote, and play-in from path", () => {
    expect(readComposerMode("", "/lineup")).toBe("lineup");
    expect(readComposerMode("", "/lineups")).toBe("ranked-lineups");
    expect(composerHref("lineup")).toBe("/lineup");
    expect(readComposerMode("", "/compare")).toBe("compare");
    expect(readComposerMode("", "/quote")).toBe("quote");
    expect(readComposerMode("", "/play-in")).toBe("play-in");
    expect(composerHref("play-in")).toBe("/play-in");
    expect(readComposerMode("", "/stat-card")).toBe("stat-card");
    expect(composerHref("stat-card")).toBe("/stat-card");
    expect(readComposerMode("", "/stat-card-cover")).toBe("stat-card-cover");
    expect(readComposerMode("", "/stat-cover")).toBe("stat-card-cover");
    expect(readComposerMode("", "/cover")).toBe("stat-card-cover");
    expect(readComposerMode("?composer=stat-card-cover", "/")).toBe(
      "stat-card-cover",
    );
    expect(composerHref("stat-card-cover")).toBe("/stat-card-cover");
    expect(readComposerMode("", "/mock-trade")).toBe("mock-trade");
    expect(readComposerMode("", "/trade-machine")).toBe("mock-trade");
    expect(readComposerMode("?composer=mock-trade", "/")).toBe("mock-trade");
    expect(composerHref("mock-trade")).toBe("/mock-trade");
    expect(readComposerMode("", "/plot")).toBe("plot");
    expect(readComposerMode("", "/scatter")).toBe("plot");
    expect(readComposerMode("?composer=plot", "/")).toBe("plot");
    expect(composerHref("plot")).toBe("/plot");
    expect(readComposerMode("", "/injury")).toBe("injury");
    expect(readComposerMode("?composer=injury-report", "/")).toBe("injury");
    expect(composerHref("injury")).toBe("/injury");
    expect(readComposerMode("", "/schedule")).toBe("schedule");
    expect(composerHref("schedule")).toBe("/schedule");
    expect(readComposerMode("", "/shot-chart")).toBe("shot-chart");
    expect(readComposerMode("", "/shot")).toBe("shot-chart");
    expect(readComposerMode("?composer=shots", "/")).toBe("shot-chart");
    expect(readComposerMode("?composer=shot", "/")).toBe("shot-chart");
    expect(composerHref("shot-chart")).toBe("/shot-chart");
    expect(readComposerMode("", "/picks")).toBe("picks");
    expect(readComposerMode("", "/locks")).toBe("picks");
    expect(readComposerMode("?composer=spreads", "/")).toBe("picks");
    expect(composerHref("picks")).toBe("/picks");
    expect(readComposerMode("", "/takeaways")).toBe("takeaways-cover");
    expect(readComposerMode("", "/nba-takeaways")).toBe("takeaways-cover");
    expect(readComposerMode("", "/takeaway")).toBe("takeaways-cover");
    expect(readComposerMode("?composer=takeaways", "/")).toBe("takeaways-cover");
    expect(composerHref("takeaways-cover")).toBe("/takeaways");
    expect(readComposerMode("", "/takeaways-card")).toBe("takeaways-card");
    expect(readComposerMode("", "/takeaways-cards")).toBe("takeaways-card");
    expect(readComposerMode("?composer=takeaways-card", "/")).toBe(
      "takeaways-card",
    );
    expect(composerHref("takeaways-card")).toBe("/takeaways-card");
    expect(readComposerMode("", "/leader-bars")).toBe("leader-bars");
    expect(readComposerMode("", "/bars")).toBe("leader-bars");
    expect(readComposerMode("?composer=leader-bars", "/")).toBe("leader-bars");
    expect(composerHref("leader-bars")).toBe("/leader-bars");
    expect(readComposerMode("", "/leader-split")).toBe("leader-split");
    expect(readComposerMode("", "/leaders")).toBe("leader-split");
    expect(readComposerMode("", "/split")).toBe("compare");
    expect(composerHref("leader-split")).toBe("/leader-split");
    expect(readComposerMode("", "/split-board")).toBe("split-board");
    expect(readComposerMode("", "/finishers")).toBe("split-board");
    expect(readComposerMode("", "/rim-finishers")).toBe("split-board");
    expect(readComposerMode("?composer=split-board", "/")).toBe("split-board");
    expect(composerHref("split-board")).toBe("/split-board");
    expect(readComposerMode("", "/lineup-compare")).toBe("lineup-compare");
    expect(readComposerMode("", "/starting-five")).toBe("lineup-compare");
    expect(readComposerMode("", "/starting-fives")).toBe("lineup-compare");
    expect(readComposerMode("", "/all-time-five")).toBe("lineup-compare");
    expect(readComposerMode("?composer=lineup-compare", "/")).toBe(
      "lineup-compare",
    );
    expect(composerHref("lineup-compare")).toBe("/lineup-compare");
    expect(readComposerMode("", "/6moy-odds")).toBe("6moy-odds");
    expect(readComposerMode("", "/sixth-man-odds")).toBe("6moy-odds");
    expect(readComposerMode("", "/6moy")).toBe("6moy-odds");
    expect(readComposerMode("?composer=6moy-odds", "/")).toBe("6moy-odds");
    expect(composerHref("6moy-odds")).toBe("/6moy-odds");
    expect(readComposerMode("", "/mvp-race")).toBe("mvp-race");
    expect(readComposerMode("", "/race-to-mvp")).toBe("mvp-race");
    expect(readComposerMode("", "/mvp-ladder")).toBe("mvp-race");
    expect(readComposerMode("?composer=mvp-race", "/")).toBe("mvp-race");
    expect(composerHref("mvp-race")).toBe("/mvp-race");
    expect(readComposerMode("", "/poster-news")).toBe("poster-news");
    expect(readComposerMode("", "/poster")).toBe("poster-news");
    expect(readComposerMode("", "/breaking-poster")).toBe("poster-news");
    expect(composerHref("poster-news")).toBe("/poster-news");
    expect(readComposerMode("", "/dual-ranks")).toBe("dual-ranks");
    expect(readComposerMode("", "/dual-rank")).toBe("dual-ranks");
    expect(composerHref("dual-ranks")).toBe("/dual-ranks");
    expect(readComposerMode("", "/quad")).toBe("quad");
    expect(readComposerMode("", "/2x2")).toBe("quad");
    expect(readComposerMode("", "/four-pack")).toBe("quad");
    expect(readComposerMode("?composer=quad", "/")).toBe("quad");
    expect(composerHref("quad")).toBe("/quad");
    expect(readComposerMode("", "/from-scratch")).toBe("scratch");
    expect(readComposerMode("", "/scratch")).toBe("scratch");
    expect(readComposerMode("", "/custom-grid")).toBe("scratch");
    expect(readComposerMode("", "/grid")).toBe("scratch");
    expect(readComposerMode("?composer=from-scratch", "/")).toBe("scratch");
    expect(composerHref("scratch")).toBe("/from-scratch");
    expect(readComposerMode("", "/leaderboard")).toBe("potd-leaderboard");
  });

  it("opens ranked lineups from path or query", () => {
    expect(readComposerMode("", "/ranked-lineups")).toBe("ranked-lineups");
    expect(readComposerMode("", "/lineups")).toBe("ranked-lineups");
    expect(readComposerMode("?composer=ranked-lineups", "/")).toBe(
      "ranked-lineups",
    );
    expect(composerHref("ranked-lineups")).toBe("/ranked-lineups");
  });

  it("lets the path win when query and path disagree", () => {
    expect(readComposerMode("?composer=tier", "/every-team")).toBe("every-team");
    expect(readComposerMode("?composer=every-team", "/tier-list")).toBe("tier");
    expect(readComposerMode("?composer=tier", "/player-of-the-day")).toBe(
      "player-of-the-day",
    );
    expect(readComposerMode("?composer=potd", "/team-of-the-week")).toBe(
      "team-of-the-week",
    );
  });
});
