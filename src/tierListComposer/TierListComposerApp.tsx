import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ComposerBoard } from "../instagramComposer/ComposerBoard";
import { BaMarkToggle } from "../instagramComposer/BaMarkToggle";
import { ComposerLookToggle } from "../instagramComposer/ComposerLookToggle";
import { PurpleFlairToggle } from "../instagramComposer/PurpleFlairToggle";
import { ComposerSaves } from "../instagramComposer/ComposerSaves";
import { ComposerStatsSampleToggle } from "../instagramComposer/ComposerStatsSampleToggle";
import { ComposerToolbar } from "../instagramComposer/ComposerToolbar";
import { ComposerNamesToggle } from "../instagramComposer/ComposerNamesToggle";
import {
  useComposerStatsSample,
  type ComposerStatsSample,
} from "../instagramComposer/composerStatsSample";
import {
  TIER_LOOK_KEY,
  useComposerLook,
  usePurpleFlair,
} from "../instagramComposer/composerLook";
import {
  TIER_TITLE_PRESETS,
  exportDateStamp,
  exportFilenameFromTitle,
} from "../instagramComposer/composerPresets";
import { TitlePresetSelect } from "../instagramComposer/TitlePresetSelect";
import {
  copyGraphicCaption,
  tierListCaption,
} from "../instagramComposer/graphicCaption";
import { withCoaches } from "../instagramComposer/nbaCoaches";
import { getTeam } from "../standingsComposer/teams";
import { useComposerUndo } from "../instagramComposer/useComposerUndo";
import {
  COMPOSER_TITLE_MAX_LENGTH,
  onComposerTextChange,
} from "../instagramComposer/titleLayout";
import { readJson, writeJson } from "../lib/browserStorage";
import { TeamPicker } from "../standingsComposer/TeamPicker";
import { autoSortMetricLabel } from "../everyTeamComposer/everyTeamState";
import { fetchEspnSeasonAverages } from "../everyTeamComposer/espnSeasonAverages";
import {
  EVERY_TEAM_STAT_METRICS,
  everyTeamCurrentSeason,
  hydrateLiveSeasonAverages,
  loadEveryTeamRosters,
  matchingTeamIds,
  parseEveryTeamStatMetric,
  withRosterDepth,
  type EveryTeamStatMetric,
} from "../everyTeamComposer/historicalRosters";
import {
  averagePlayerStat,
  averageTeamStat,
  overlayCountingStats,
  seasonsForStatsWindow,
  statsWindowLabel,
} from "./statsWindow";
import { exportTierListPng } from "./exportTierPng";
import { PlayerFilterBar } from "./PlayerFilterBar";
import { PlayerPicker } from "./PlayerPicker";
import {
  TierListGraphic,
  type TierPickerTarget,
} from "./TierListGraphic";
import {
  EMPTY_PLAYER_FILTERS,
  MINUTES_SPAN,
  NBA_ACTIVE_PLAYERS,
  PLAYER_FILTERS_KEY,
  getPlayer,
  isEmptyPlayerFilters,
  isFullRange,
  onePlayerPerTeam,
  parsePlayerSearchFilters,
  ROLE_STARTER_FILTER,
  searchPlayers,
  type PlayerSearchFilters,
} from "./nbaActivePlayers";
import {
  addTeamToRow,
  addTier,
  clearTierOccupants,
  createDefaultRows,
  DEFAULT_TIER_TITLE,
  groupIdsByValues,
  isTierDraft,
  MAX_TIERS,
  MIN_TIERS,
  placeTeamAt,
  populateMatchingBoard,
  removeLastTier,
  removeTeamFromRow,
  replaceTeamInRow,
  setTierColor,
  setTierLabel,
  usedLabelsForPicker,
  usedTeamIds,
  type TierRow,
  type TierSplit,
  type TierSubject,
} from "./tierState";
import "@fontsource/montserrat/latin-900.css";
import "./tierListComposer.css";
import { confirmBlankPost } from "../instagramComposer/confirmBlankPost";

const TEAM_STORAGE_KEY = "ddgm:tier-list-composer";
const PLAYER_STORAGE_KEY = "ddgm:tier-list-composer-players";
const SUBJECT_STORAGE_KEY = "ddgm:tier-list-subject";

interface TierComposerDraft {
  title: string;
  rows: TierRow[];
  showBa?: boolean;
  showNames?: boolean;
}

/** Don't leave Populate hanging when ESPN is slow — the baked table still ranks. */
const LIVE_STATS_WAIT_MS = 6000;

/** Every board filter, read fresh so a click never uses a pre-load list. */
const matchingIdsFor = (
  subject: TierSubject,
  filters: PlayerSearchFilters,
  sample: ComposerStatsSample,
  perTeamMetric: EveryTeamStatMetric | null,
) => {
  if (subject === "teams") {
    return matchingTeamIds(filters);
  }
  const catalog =
    filters.position === "Coach"
      ? withCoaches(NBA_ACTIVE_PLAYERS)
      : NBA_ACTIVE_PLAYERS;
  const matched = searchPlayers(
    "",
    filters,
    overlayCountingStats(withRosterDepth(catalog), filters, sample),
  );
  if (!perTeamMetric) {
    return matched.map((player) => player.id);
  }
  const seasons = seasonsForStatsWindow(filters);
  return onePlayerPerTeam(matched, (player) =>
    averagePlayerStat(player.id, player.team, perTeamMetric, seasons, sample),
  ).map((player) => player.id);
};

const storageKeyFor = (subject: TierSubject) =>
  subject === "players" ? PLAYER_STORAGE_KEY : TEAM_STORAGE_KEY;

const readSubject = (): TierSubject => {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("subject")?.toLowerCase() === "players") {
      return "players";
    }
  } catch {
    // ignore
  }
  const stored = readJson<string>(SUBJECT_STORAGE_KEY);
  return stored === "players" ? "players" : "teams";
};

const writeSubject = (subject: TierSubject) => {
  writeJson(SUBJECT_STORAGE_KEY, subject);
  try {
    const url = new URL(window.location.href);
    if (subject === "players") {
      url.searchParams.set("subject", "players");
    } else {
      url.searchParams.delete("subject");
    }
    const next = `${url.pathname}${url.search}${url.hash}`;
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== next) {
      window.history.replaceState({}, "", next);
    }
  } catch {
    // ignore
  }
};

const loadDraft = (subject: TierSubject): TierComposerDraft => {
  const stored = readJson<Partial<TierComposerDraft>>(storageKeyFor(subject));
  if (isTierDraft(stored)) {
    return {
      title: stored.title.trim() || DEFAULT_TIER_TITLE,
      rows: stored.rows,
      showBa: stored.showBa !== false,
      showNames: stored.showNames === true,
    };
  }
  return {
    title: stored?.title?.trim() ? stored.title : DEFAULT_TIER_TITLE,
    rows: createDefaultRows(),
    showBa: stored?.showBa !== false,
    showNames: stored?.showNames === true,
  };
};

export function TierListComposerApp() {
  const boardRef = useRef<HTMLElement | null>(null);
  const [subject, setSubject] = useState<TierSubject>("teams");
  const [title, setTitle] = useState(DEFAULT_TIER_TITLE);
  const [rows, setRows] = useState<TierRow[]>(createDefaultRows);
  const [active, setActive] = useState<TierPickerTarget | null>(null);
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [playerFilters, setPlayerFilters] =
    useState<PlayerSearchFilters>(EMPTY_PLAYER_FILTERS);
  const [onePerTeamChoice, setOnePerTeamChoice] = useState<boolean | null>(null);
  const [filterEpoch, setFilterEpoch] = useState(0);
  const [rostersReady, setRostersReady] = useState(false);
  const [groupMetric, setGroupMetric] = useState<EveryTeamStatMetric>("points");
  const [tierSplit, setTierSplit] = useState<TierSplit>("even");
  const [grouping, setGrouping] = useState(false);
  const [look, setLook] = useComposerLook(TIER_LOOK_KEY);
  const [purpleFlair, setPurpleFlair] = usePurpleFlair();
  const [statsSample, setStatsSample] = useComposerStatsSample();
  const [showBa, setShowBa] = useState(true);
  const [showNames, setShowNames] = useState(false);
  const [liveEpoch, setLiveEpoch] = useState(0);
  const { push, undo, redo, canUndo, canRedo } = useComposerUndo<TierRow[]>();
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  // Starters means one face per club unless the chip is switched off.
  const onePerTeam =
    subject === "players" &&
    (onePerTeamChoice ?? playerFilters.role === ROLE_STARTER_FILTER);
  const changePlayerFilters = (next: PlayerSearchFilters) => {
    if (next.role !== playerFilters.role) {
      setOnePerTeamChoice(null);
    }
    setPlayerFilters(next);
  };
  const matchingIds = useMemo(
    () =>
      matchingIdsFor(
        subject,
        playerFilters,
        statsSample,
        onePerTeam ? groupMetric : null,
      ),
    [
      subject,
      playerFilters,
      rostersReady,
      statsSample,
      liveEpoch,
      onePerTeam,
      groupMetric,
    ],
  );
  const filteredPlayerCount = matchingIds.length;

  const resetPlayerFilters = () => {
    setPlayerFilters({ ...EMPTY_PLAYER_FILTERS });
    setOnePerTeamChoice(null);
    setFilterEpoch((value) => value + 1);
  };

  useEffect(() => {
    document.title =
      subject === "players" ? "Player tier list graphic" : "Tier list graphic";
  }, [subject]);

  useEffect(() => {
    const initial = readSubject();
    const draft = loadDraft(initial);
    setSubject(initial);
    setTitle(draft.title);
    setRows(draft.rows);
    setShowBa(draft.showBa !== false);
    setShowNames(draft.showNames === true);
    setPlayerFilters(parsePlayerSearchFilters(readJson(PLAYER_FILTERS_KEY)));
    setHydrated(true);
    void loadEveryTeamRosters()
      .then(() => setRostersReady(true))
      .catch(() => {
        setRostersReady(false);
      });
  }, []);

  useEffect(() => {
    if (!rostersReady) {
      return;
    }
    const current = everyTeamCurrentSeason();
    const seasons = seasonsForStatsWindow(playerFilters);
    if (!seasons.includes(current) || statsSample !== "regular") {
      return;
    }
    let cancelled = false;
    void fetchEspnSeasonAverages(current, statsSample).then((rows) => {
      if (cancelled) {
        return;
      }
      hydrateLiveSeasonAverages(rows.size > 0 ? rows : null);
      setLiveEpoch((value) => value + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [
    rostersReady,
    playerFilters.statsWindow,
    playerFilters.statsFrom,
    playerFilters.statsTo,
    statsSample,
  ]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    writeJson(storageKeyFor(subject), { title, rows, showBa, showNames });
  }, [title, rows, showBa, showNames, subject, hydrated]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    writeJson(PLAYER_FILTERS_KEY, playerFilters);
  }, [playerFilters, hydrated]);

  const selectSubject = (next: TierSubject) => {
    if (next === subject) {
      return;
    }
    writeJson(storageKeyFor(subject), { title, rows, showBa, showNames });
    const draft = loadDraft(next);
    setSubject(next);
    setTitle(draft.title);
    setRows(draft.rows);
    setShowBa(draft.showBa !== false);
    setShowNames(draft.showNames === true);
    setActive(null);
    writeSubject(next);
  };

  const closePicker = useCallback(() => setActive(null), []);

  const handleExport = async () => {
    const node = boardRef.current;
    if (!node) {
      setStatus("Graphic is not ready to export.");
      return;
    }
    setExporting(true);
    setStatus("Rendering PNG…");
    setActive(null);
    try {
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
      await exportTierListPng(
        node,
        exportFilenameFromTitle(title, "nba-tier-list", exportDateStamp()),
        {
          title,
          rows,
          subject,
          look,
          purpleFlair,
          showBa,
          showNames,
        },
      );
      setStatus("Download started.");
    } catch (error) {
      console.error(error);
      setStatus("Could not export PNG.");
    } finally {
      setExporting(false);
    }
  };

  const handleResetKeepPhotos = () => {
    push(rows);
    setTitle(DEFAULT_TIER_TITLE);
    setActive(null);
    setStatus("Reset — ranking kept.");
  };

  const handleReset = () => {
    if (!confirmBlankPost()) {
      return;
    }
    push(rows);
    setTitle(DEFAULT_TIER_TITLE);
    setRows(createDefaultRows());
    setActive(null);
    setStatus("Blank post.");
  };

  const handleClearPlayers = () => {
    if (!usedTeamIds(rows).size) {
      setStatus("Board is already empty.");
      return;
    }
    push(rows);
    setRows(clearTierOccupants(rows));
    setActive(null);
    setStatus(
      subject === "players" ? "Cleared players." : "Cleared teams.",
    );
  };

  const handleExportSquare = async () => {
    const node = boardRef.current;
    if (!node) {
      setStatus("Graphic is not ready to export.");
      return;
    }
    setExporting(true);
    setActive(null);
    try {
      await exportTierListPng(
        node,
        exportFilenameFromTitle(title, "nba-tier-list", exportDateStamp()),
        {
          title,
          rows,
          subject,
          look,
          purpleFlair,
          showBa,
          showNames,
        },
        false,
        true,
      );
      setStatus("1:1 PNG download started.");
    } catch (error) {
      console.error(error);
      setStatus("Could not export 1:1 PNG.");
    } finally {
      setExporting(false);
    }
  };

  const valuesForIds = (ids: string[], metric: EveryTeamStatMetric) => {
    const seasons = seasonsForStatsWindow(playerFilters);
    const values = new Map<string, number | null>();
    ids.forEach((id) => {
      if (subject === "teams") {
        values.set(id, averageTeamStat(id, metric, seasons, statsSample));
        return;
      }
      const player = getPlayer(id);
      values.set(
        id,
        averagePlayerStat(id, player?.team ?? null, metric, seasons, statsSample),
      );
    });
    return values;
  };

  const loadTierStats = async () => {
    try {
      await loadEveryTeamRosters();
      setRostersReady(true);
    } catch {
      return false;
    }
    const current = everyTeamCurrentSeason();
    if (
      statsSample === "regular" &&
      seasonsForStatsWindow(playerFilters).includes(current)
    ) {
      const live = await Promise.race([
        fetchEspnSeasonAverages(current, statsSample),
        new Promise<null>((resolve) =>
          window.setTimeout(() => resolve(null), LIVE_STATS_WAIT_MS),
        ),
      ]);
      if (live?.size) {
        hydrateLiveSeasonAverages(live);
        setLiveEpoch((value) => value + 1);
      }
    }
    return true;
  };

  const noMatchStatus = () => {
    if (
      subject === "players" &&
      !isFullRange(playerFilters.minutesRange, MINUTES_SPAN) &&
      !searchPlayers(
        "",
        {},
        overlayCountingStats(NBA_ACTIVE_PLAYERS, playerFilters, statsSample),
      ).some((player) => (player.mpg ?? 0) > 0)
    ) {
      return `No minutes on file for ${statsWindowLabel(playerFilters)} — reset the Minutes filter.`;
    }
    return "No names match the current filters.";
  };

  /** Swap the board for exactly the names matching the filters, then rank them. */
  const populateBoard = async (metric: EveryTeamStatMetric) => {
    if (grouping) {
      return;
    }
    setGrouping(true);
    setStatus("Loading season stats…");
    try {
      if (!(await loadTierStats())) {
        setStatus("Couldn't load season stats.");
        return;
      }
      const ids = matchingIdsFor(
        subject,
        playerFilters,
        statsSample,
        onePerTeam ? metric : null,
      );
      if (!ids.length) {
        setStatus(noMatchStatus());
        return;
      }
      const board = rowsRef.current;
      const values = valuesForIds(ids, metric);
      const result = populateMatchingBoard(
        board,
        ids,
        values,
        tierSplit,
        onePerTeam,
      );
      const held = onePerTeam
        ? ids.filter((id) => values.get(id) == null).length
        : 0;
      const label = autoSortMetricLabel(metric);
      const item = subject === "players" ? "player" : "team";
      const names = `${result.placed} matching ${item}${result.placed === 1 ? "" : "s"}`;
      const window = statsWindowLabel(playerFilters);
      push(board);
      setActive(null);
      setRows(result.rows);
      setStatus(
        result.ranked
          ? `Filled ${names} and grouped by ${label} into ${result.rows.length} tiers.${
              result.skipped
                ? ` Left off ${result.skipped} with no ${label} for ${window}.`
                : held
                  ? ` ${held} with no ${label} for ${window} ${held === 1 ? "is" : "are"} in the bottom tier.`
                  : ""
            }`
          : `Filled ${names}, unranked — no ${label} for ${window}.`,
      );
    } finally {
      setGrouping(false);
    }
  };

  /** Re-rank whatever is already on the board. Filters don't add or drop names. */
  const sortBoard = async (metric: EveryTeamStatMetric) => {
    if (grouping) {
      return;
    }
    setGrouping(true);
    setStatus("Loading season stats…");
    try {
      if (!(await loadTierStats())) {
        setStatus("Couldn't load season stats.");
        return;
      }
      const board = rowsRef.current;
      const used = [...usedTeamIds(board)];
      const values = valuesForIds(used, metric);
      const scored = used.filter((id) => values.get(id) != null).length;
      const label = autoSortMetricLabel(metric);
      if (scored === 0) {
        setStatus(`No ${label} yet for ${statsWindowLabel(playerFilters)}.`);
        return;
      }
      const grouped = groupIdsByValues(board, values, tierSplit);
      push(board);
      setActive(null);
      setRows(grouped);
      setStatus(
        `Grouped ${scored} by ${label} into ${grouped.length} tiers (highest in ${grouped[0]?.label || "S"}).`,
      );
    } finally {
      setGrouping(false);
    }
  };

  const handlePopulateMatching = () => {
    void populateBoard(groupMetric);
  };

  const handleGroupByStat = (metric: EveryTeamStatMetric) => {
    if (usedTeamIds(rowsRef.current).size === 0) {
      void populateBoard(metric);
      return;
    }
    void sortBoard(metric);
  };

  const handleExportStory = async () => {
    const node = boardRef.current;
    if (!node) {
      return;
    }
    setExporting(true);
    setActive(null);
    try {
      await exportTierListPng(
        node,
        exportFilenameFromTitle(title, "nba-tier-list", exportDateStamp(), true),
        { title, rows, subject, look, purpleFlair, showBa, showNames },
        true,
      );
      setStatus("Story PNG download started.");
    } catch (error) {
      console.error(error);
      setStatus("Could not export story PNG.");
    } finally {
      setExporting(false);
    }
  };

  const pickerRow = active ? rows[active.rowIndex] : null;
  const noun = subject === "players" ? "player" : "team";

  return (
    <div className="sc-composer">
      <ComposerToolbar
        title={subject === "players" ? "Player tier list" : "Team tier list"}
        identity={
          <>
        <div className="sc-subject" role="tablist" aria-label="Tier list subject">
          <button
            type="button"
            role="tab"
            className={subject === "teams" ? "sc-chip is-on" : "sc-chip"}
            aria-selected={subject === "teams"}
            onClick={() => selectSubject("teams")}
          >
            Teams
          </button>
          <button
            type="button"
            role="tab"
            className={subject === "players" ? "sc-chip is-on" : "sc-chip"}
            aria-selected={subject === "players"}
            onClick={() => selectSubject("players")}
          >
            Players
          </button>
        </div>
        <label className="sc-field sc-field--wide">
          Title
          <input
            value={title}
            maxLength={COMPOSER_TITLE_MAX_LENGTH}
            onChange={(event) =>
              onComposerTextChange(event, setTitle, COMPOSER_TITLE_MAX_LENGTH)
            }
          />
        </label>
        <TitlePresetSelect
          value={title}
          presets={TIER_TITLE_PRESETS}
          onChange={setTitle}
        />
          </>
        }
        data={
          <>
        <ComposerStatsSampleToggle
          sample={statsSample}
          onChange={setStatsSample}
        />
        <div className="sc-look sc-look--sort" role="group" aria-label="Populate matching filters">
          <span className="sc-look__label">Board</span>
          <button
            type="button"
            className="sc-chip"
            aria-label="Populate matching"
            onClick={handlePopulateMatching}
            disabled={grouping}
          >
            Populate matching
          </button>
          {subject === "players" ? (
            <button
              type="button"
              className={onePerTeam ? "sc-chip is-on" : "sc-chip"}
              aria-pressed={onePerTeam}
              title={`Only each team's best match by ${autoSortMetricLabel(groupMetric)}`}
              onClick={() => setOnePerTeamChoice(!onePerTeam)}
            >
              One per team
            </button>
          ) : null}
          <span className="sc-look__label">
            {filteredPlayerCount} match
            {isEmptyPlayerFilters(playerFilters) ? "" : " · filters on"}
          </span>
        </div>
        <div className="sc-look sc-look--sort" role="group" aria-label="Group board by stat">
          <span className="sc-look__label">Group by</span>
          <select
            value={groupMetric}
            aria-label="Group-by stat"
            onChange={(event) =>
              setGroupMetric(parseEveryTeamStatMetric(event.target.value))
            }
          >
            {EVERY_TEAM_STAT_METRICS.map((metric) => (
              <option key={metric.id} value={metric.id}>
                {metric.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={tierSplit === "fat-s" ? "sc-chip is-on" : "sc-chip"}
            aria-pressed={tierSplit === "fat-s"}
            onClick={() =>
              setTierSplit((current) => (current === "fat-s" ? "even" : "fat-s"))
            }
          >
            Fat S
          </button>
          <button
            type="button"
            className="sc-chip"
            aria-label="Sort into tiers"
            onClick={() => handleGroupByStat(groupMetric)}
            disabled={grouping}
          >
            Sort into tiers
          </button>
        </div>
        <button
          type="button"
          className="sc-chip"
          onClick={() => {
            push(rows);
            setRows((current) => addTier(current));
          }}
          disabled={rows.length >= MAX_TIERS}
        >
          Add tier
        </button>
        <button
          type="button"
          className="sc-chip"
          onClick={() => {
            push(rows);
            setRows((current) => removeLastTier(current));
          }}
          disabled={rows.length <= MIN_TIERS}
        >
          Remove tier
        </button>
          </>
        }
        filters={
          <PlayerFilterBar
            variant={subject}
            filters={playerFilters}
            matchCount={filteredPlayerCount}
            onChange={changePlayerFilters}
            onReset={resetPlayerFilters}
          />
        }
        board={
          <>
            <ComposerNamesToggle
              on={showNames}
              onChange={setShowNames}
              ariaLabel="Show names on cells"
            />
            <ComposerLookToggle look={look} onChange={setLook} />
            <PurpleFlairToggle on={purpleFlair} onChange={setPurpleFlair} />
            <BaMarkToggle on={showBa} onChange={setShowBa} />
          </>
        }
        persist={
        <ComposerSaves
          storageKey={
            subject === "players"
              ? "ddgm:tier-list-composer-players:saves"
              : "ddgm:tier-list-composer:saves"
          }
          board={{ title, rows, showBa, showNames }}
          onLoad={(next) => {
            setTitle(next.title);
            setRows(next.rows);
            setShowBa(next.showBa !== false);
            setShowNames(next.showNames === true);
            setStatus("Loaded named graphic.");
          }}
        />
        }
        actions={
          <>
          <button
            type="button"
            className="sc-btn sc-btn--ghost"
            onClick={() => {
              const previous = undo(rows);
              if (previous) {
                setRows(previous);
                setStatus("Undid last change.");
              }
            }}
            disabled={!canUndo}
          >
            Undo
          </button>
          <button
            type="button"
            className="sc-btn sc-btn--ghost"
            onClick={() => {
              const next = redo(rows);
              if (next) {
                setRows(next);
                setStatus("Redid last change.");
              }
            }}
            disabled={!canRedo}
          >
            Redo
          </button>
          <button type="button" className="sc-btn sc-btn--ghost" onClick={handleResetKeepPhotos}>
            Reset keep photos
          </button>
          <button
            type="button"
            className="sc-btn sc-btn--ghost"
            aria-label="Clear players"
            onClick={handleClearPlayers}
          >
            Clear players
          </button>
          <button type="button" className="sc-btn sc-btn--ghost" onClick={handleReset}>
            Blank post
          </button>
          <button
            type="button"
            className="sc-btn sc-btn--ghost"
            onClick={() => {
              void copyGraphicCaption(
                tierListCaption(
                  title,
                  rows.map((row) => ({
                    label: row.label,
                    names: row.teams
                      .map((id) =>
                        subject === "players"
                          ? (getPlayer(id)?.name ?? "")
                          : (getTeam(id)?.name ?? ""),
                      )
                      .filter(Boolean),
                  })),
                ),
              ).then(
                () => setStatus("Caption copied."),
                () => setStatus("Could not copy caption."),
              );
            }}
          >
            Copy caption
          </button>
          <button
            type="button"
            className="sc-btn sc-btn--ghost sc-hud-full-only"
            onClick={() => void handleExportStory()}
            disabled={exporting}
          >
            Export 9:16
          </button>
          <button
            type="button"
            className="sc-btn sc-btn--ghost sc-btn--aside sc-hud-full-only"
            onClick={() => void handleExportSquare()}
            disabled={exporting}
            aria-label="Export 1:1"
          >
            Export 1:1
          </button>
          <button
            type="button"
            className="sc-btn sc-btn--primary"
            onClick={() => void handleExport()}
            disabled={exporting}
          >
            {exporting ? "Exporting…" : "Export PNG"}
          </button>
          </>
        }
      />

      <main className="sc-stage">
        <div className="sc-stage__frame">
          <ComposerBoard>
          <TierListGraphic
            ref={boardRef}
            title={title}
            rows={rows}
            subject={subject}
            look={look}
            purpleFlair={purpleFlair}
            showBa={showBa}
            showNames={showNames}
            active={exporting ? null : active}
            exporting={exporting}
            onTitleChange={setTitle}
            onLabelChange={(index, label) =>
              setRows((current) => setTierLabel(current, index, label))
            }
            onColorChange={(index, color) =>
              setRows((current) => setTierColor(current, index, color))
            }
            onSelectAdd={(rowIndex) =>
              setActive({ rowIndex, replaceId: null })
            }
            onSelectTeam={(rowIndex, teamId) =>
              setActive({ rowIndex, replaceId: teamId })
            }
            onRemoveTeam={(rowIndex, teamId) => {
              push(rows);
              setRows((current) => removeTeamFromRow(current, rowIndex, teamId));
            }}
            onPlaceTeam={(rowIndex, index, teamId) => {
              push(rows);
              setRows((current) => placeTeamAt(current, rowIndex, index, teamId));
            }}
          />
          </ComposerBoard>
          <p className="sc-hint">
            Click a square to add a {noun}. Populate matching replaces the board
            with everyone who fits the current filters (Undo brings it back).
            Sort into tiers re-ranks the names already on it.
            Clear players empties cells and keeps labels, colors, and row count.
            Tiers range from 3 to 10. Downloads a 4:5 Instagram PNG — nothing is
            posted.
          </p>
          {status ? <p className="sc-status">{status}</p> : null}
        </div>
      </main>

      {active && pickerRow && subject === "teams" ? (
        <TeamPicker
          heading={`Pick team · ${pickerRow.label || "tier"}`}
          hint="Click a club to add it to this tier. Used teams move here."
          currentId={active.replaceId}
          usedLabels={usedLabelsForPicker(rows, active.rowIndex, active.replaceId)}
          clearLabel={active.replaceId ? "Remove from row" : "Clear slot"}
          onPick={(teamId) => {
            push(rows);
            setRows((current) =>
              active.replaceId
                ? replaceTeamInRow(
                    current,
                    active.rowIndex,
                    active.replaceId,
                    teamId,
                  )
                : addTeamToRow(current, active.rowIndex, teamId),
            );
            setActive(null);
          }}
          onClear={
            active.replaceId
              ? () => {
                  push(rows);
                  setRows((current) =>
                    removeTeamFromRow(
                      current,
                      active.rowIndex,
                      active.replaceId as string,
                    ),
                  );
                  setActive(null);
                }
              : undefined
          }
          onClose={closePicker}
        />
      ) : null}

      {active && pickerRow && subject === "players" ? (
        <PlayerPicker
          key={filterEpoch}
          heading={`Pick player · ${pickerRow.label || "tier"}`}
          hint="Players and head coaches. Board filters already applied."
          includeCoaches
          lockedFilters={playerFilters}
          scoringLabel={`${statsWindowLabel(playerFilters)} PPG`}
          currentId={active.replaceId}
          usedLabels={usedLabelsForPicker(rows, active.rowIndex, active.replaceId)}
          clearLabel={active.replaceId ? "Remove from row" : "Clear slot"}
          onPick={(playerId) => {
            push(rows);
            setRows((current) =>
              active.replaceId
                ? replaceTeamInRow(
                    current,
                    active.rowIndex,
                    active.replaceId,
                    playerId,
                  )
                : addTeamToRow(current, active.rowIndex, playerId),
            );
            setActive(null);
          }}
          onClear={
            active.replaceId
              ? () => {
                  push(rows);
                  setRows((current) =>
                    removeTeamFromRow(
                      current,
                      active.rowIndex,
                      active.replaceId as string,
                    ),
                  );
                  setActive(null);
                }
              : undefined
          }
          onClose={closePicker}
        />
      ) : null}
    </div>
  );
}
