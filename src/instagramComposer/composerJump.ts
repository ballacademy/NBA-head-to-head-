import type { ComposerMode } from "./composerMode";

export interface ComposerJumpTab {
  mode: ComposerMode;
  label: string;
}

const ALIASES: Array<{ needle: string; mode: ComposerMode }> = [
  { needle: "head", mode: "headline" },
  { needle: "hl", mode: "headline" },
  { needle: "potd", mode: "player-of-the-day" },
  { needle: "totw+", mode: "team-of-the-week-plus" },
  { needle: "totw plus", mode: "team-of-the-week-plus" },
  { needle: "shot", mode: "shot-chart" },
  { needle: "shots", mode: "shot-chart" },
  { needle: "picks", mode: "picks" },
  { needle: "locks", mode: "picks" },
  { needle: "spreads", mode: "picks" },
  { needle: "takeaways", mode: "takeaways-cover" },
  { needle: "takeaway", mode: "takeaways-cover" },
  { needle: "cards", mode: "takeaways-card" },
  { needle: "cover", mode: "stat-card-cover" },
  { needle: "lb", mode: "potd-leaderboard" },
  { needle: "leaderboard", mode: "potd-leaderboard" },
  { needle: "bars", mode: "leader-bars" },
  { needle: "leaders", mode: "leader-split" },
  { needle: "finishers", mode: "split-board" },
  { needle: "rim", mode: "split-board" },
  { needle: "split board", mode: "split-board" },
  { needle: "lineup compare", mode: "lineup-compare" },
  { needle: "starting five", mode: "lineup-compare" },
  { needle: "starting-five", mode: "lineup-compare" },
  { needle: "all-time five", mode: "lineup-compare" },
  { needle: "6moy", mode: "6moy-odds" },
  { needle: "sixth man", mode: "6moy-odds" },
  { needle: "smoy", mode: "6moy-odds" },
  { needle: "kalshi", mode: "6moy-odds" },
  { needle: "mvp race", mode: "mvp-race" },
  { needle: "mvp-race", mode: "mvp-race" },
  { needle: "race to mvp", mode: "mvp-race" },
  { needle: "poster", mode: "poster-news" },
  { needle: "dual", mode: "dual-ranks" },
  { needle: "quad", mode: "quad" },
  { needle: "four pack", mode: "quad" },
  { needle: "four-pack", mode: "quad" },
  { needle: "2x2", mode: "quad" },
  { needle: "2×2", mode: "quad" },
  { needle: "scratch", mode: "scratch" },
  { needle: "from scratch", mode: "scratch" },
  { needle: "from-scratch", mode: "scratch" },
  { needle: "custom grid", mode: "scratch" },
  { needle: "grid", mode: "scratch" },
  { needle: "xy", mode: "plot" },
  { needle: "scatter", mode: "plot" },
];

export const composerJumpHaystack = (tab: ComposerJumpTab) =>
  tab.label.toLowerCase();

export const matchingComposerTabs = (
  query: string,
  tabs: ComposerJumpTab[],
) => {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return tabs;
  }
  const aliased = new Set(
    ALIASES.filter(
      (row) =>
        needle === row.needle ||
        row.needle.startsWith(needle) ||
        needle.startsWith(row.needle),
    ).map((row) => row.mode),
  );
  return tabs.filter(
    (tab) => aliased.has(tab.mode) || composerJumpHaystack(tab).includes(needle),
  );
};

/** Unique hit so typing `head` opens Headline instead of only filtering. */
export const jumpComposerMode = (
  query: string,
  tabs: ComposerJumpTab[],
): ComposerMode | null => {
  const hits = matchingComposerTabs(query, tabs);
  if (!query.trim()) {
    return null;
  }
  if (hits.length === 1) {
    return hits[0]!.mode;
  }
  const exact = hits.find(
    (tab) => tab.label.toLowerCase() === query.trim().toLowerCase(),
  );
  return exact?.mode ?? null;
};
