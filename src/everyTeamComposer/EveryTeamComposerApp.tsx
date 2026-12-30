import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ComposerBoard } from "../instagramComposer/ComposerBoard";
import { BaMarkToggle } from "../instagramComposer/BaMarkToggle";
import { ComposerLookToggle } from "../instagramComposer/ComposerLookToggle";
import { PurpleFlairToggle } from "../instagramComposer/PurpleFlairToggle";
import { ComposerSaves } from "../instagramComposer/ComposerSaves";
import { ComposerStatsSampleToggle } from "../instagramComposer/ComposerStatsSampleToggle";
import { ComposerToolbar } from "../instagramComposer/ComposerToolbar";
import { ComposerNamesToggle } from "../instagramComposer/ComposerNamesToggle";
import { StripStatHud } from "../instagramComposer/StripStatHud";
import { ComposerDateRange } from "../instagramComposer/ComposerDateRange";
import { ComposerNightDate } from "../instagramComposer/ComposerNightDate";
import { useComposerNight } from "../instagramComposer/composerNight";
import {
  rangeCoversSeasonToDate,
  rangesEqual,
  seasonDateRange,
  useComposerDateRange,
} from "../instagramComposer/composerDateRange";
import { useComposerStatsSample } from "../instagramComposer/composerStatsSample";
import { fetchRangeProduction } from "../playerOfTheDayComposer/nightStandouts";
import {
  EVERY_TEAM_LOOK_KEY,
  useComposerLook,
  usePurpleFlair,
} from "../instagramComposer/composerLook";
import {
  EVERY_TEAM_TITLE_PRESETS,
  exportDateStamp,
  exportFilenameFromTitle,
} from "../instagramComposer/composerPresets";
import { TitlePresetSelect } from "../instagramComposer/TitlePresetSelect";
import {
  copyGraphicCaption,
  everyTeamCaption,
} from "../instagramComposer/graphicCaption";
import { useComposerUndo } from "../instagramComposer/useComposerUndo";
import {
  COMPOSER_TITLE_MAX_LENGTH,
  onComposerTextChange,
} from "../instagramComposer/titleLayout";
import { readJson, writeJson } from "../lib/browserStorage";
import { DEFAULT_BRAND } from "../standingsComposer/rankingState";
import { PlayerPicker } from "../tierListComposer/PlayerPicker";
import {
  ALL_PLAYER_FILTER,
  EMPTY_PLAYER_FILTERS,
  POSITION_FILTERS,
} from "../tierListComposer/nbaActivePlayers";
import { EveryTeamGraphic } from "./EveryTeamGraphic";
import { exportEveryTeamPng } from "./exportEveryTeamPng";
import {
  assignEveryTeamSeat,
  autoFillEveryTeamPartners,
  autoFillEveryTeamSlots,
  autoSortMetricLabel,
  autoSortRankedOrder,
  rankedMetricValues,
  clearEveryTeamTeam,
  createDefaultRankedOrder,
  createEmptyEveryTeamSlots,
  DEFAULT_EVERY_TEAM_TITLE,
  everyTeamCaptionNames,
  fillEveryTeamFromNight,
  fillEveryTeamFromRange,
  fillEveryTeamPartnersFromNight,
  fillEveryTeamPartnersFromRange,
  liveCountingFromRangeRows,
  rankedRangeMetricValues,
  isEveryTeamDraft,
  isEveryTeamSlots,
  nextEmptyEveryTeamSlot,
  normalizeRankedOrder,
  insertRankedOrder,
  parseEveryTeamGridGroup,
  pruneSlotsToSeasons,
  slotIndexForTeam,
  teamAtSlot,
  usedEveryTeamLabels,
  type EveryTeamGridGroup,
  type EveryTeamNightMetric,
  type EveryTeamSeat,
  type EveryTeamSlots,
} from "./everyTeamState";
import {
  EVERY_TEAM_SORT_KEY,
  EVERY_TEAM_STAT_RATES,
  everyTeamCurrentSeason,
  everyTeamSeasons,
  getRosterPlayer,
  hasLiveSeasonAverages,
  historyLabel,
  hydrateLiveSeasonAverages,
  hydrateLiveWindowAverages,
  isEveryTeamRostersReady,
  isMissingSeason,
  loadEveryTeamRosters,
  missingSeasonReason,
  parseCellSeasons,
  previousSeason,
  parseEveryTeamSeason,
  parseEveryTeamStatMetric,
  parseEveryTeamStatRate,
  rosterAsTierPlayers,
  rosterHasPlayer,
  seasonForTeam,
  setCellSeason,
  type EveryTeamStatMetric,
  type EveryTeamStatRate,
} from "./historicalRosters";
import "@fontsource/montserrat/latin-900.css";
import "./everyTeamComposer.css";
import { confirmBlankPost } from "../instagramComposer/confirmBlankPost";
import { fetchEspnSeasonAverages } from "./espnSeasonAverages";

const STORAGE_KEY = "ddgm:every-team-composer";
const DATE_RANGE_KEY = "ddgm:every-team-date-range";

interface EveryTeamBoardSnapshot {
  slots: EveryTeamSlots;
  partners: EveryTeamSlots;
  rankedOrder: string[];
  season: string;
  cellSeasons: Record<string, string>;
}

interface EveryTeamComposerDraft {
  brand: string;
  title: string;
  slots: EveryTeamSlots;
  showBa?: boolean;
  ranked?: boolean;
  rankedOrder?: string[];
  showNames?: boolean;
  showHistoricalLogos?: boolean;
  season?: string;
  cellSeasons?: Record<string, string>;
  duo?: boolean;
  partners?: EveryTeamSlots;
  gridGroup?: EveryTeamGridGroup;
  showCellStat?: boolean;
  cellStatMetric?: EveryTeamStatMetric;
  statRate?: EveryTeamStatRate;
}

const loadDraft = (): EveryTeamComposerDraft => {
  const stored = readJson<Partial<EveryTeamComposerDraft>>(STORAGE_KEY);
  const season = parseEveryTeamSeason(stored?.season);
  const cellSeasons = parseCellSeasons(stored?.cellSeasons);
  const slots = isEveryTeamDraft(stored)
    ? pruneSlotsToSeasons(stored.slots, season, cellSeasons)
    : createEmptyEveryTeamSlots();
  return {
    brand: stored?.brand?.trim() ? stored.brand : DEFAULT_BRAND,
    title: stored?.title?.trim() ? stored.title : DEFAULT_EVERY_TEAM_TITLE,
    slots,
    showBa: stored?.showBa === true,
    ranked: stored?.ranked === true,
    rankedOrder: normalizeRankedOrder(stored?.rankedOrder),
    showNames: stored?.showNames === true,
    showHistoricalLogos: stored?.showHistoricalLogos === true,
    season,
    cellSeasons,
    duo: stored?.duo === true,
    gridGroup: parseEveryTeamGridGroup(stored?.gridGroup),
    partners: isEveryTeamSlots(stored?.partners)
      ? pruneSlotsToSeasons(stored.partners, season, cellSeasons)
      : createEmptyEveryTeamSlots(),
    showCellStat: stored?.showCellStat !== false,
    cellStatMetric: parseEveryTeamStatMetric(stored?.cellStatMetric),
    statRate: parseEveryTeamStatRate(stored?.statRate),
  };
};

export function EveryTeamComposerApp() {
  const boardRef = useRef<HTMLElement | null>(null);
  const [brand, setBrand] = useState(DEFAULT_BRAND);
  const [title, setTitle] = useState(DEFAULT_EVERY_TEAM_TITLE);
  const [slots, setSlots] = useState<EveryTeamSlots>(createEmptyEveryTeamSlots);
  const [ranked, setRanked] = useState(false);
  const [rankedOrder, setRankedOrder] = useState<string[]>(createDefaultRankedOrder);
  const [season, setSeason] = useState(everyTeamCurrentSeason);
  const [cellSeasons, setCellSeasons] = useState<Record<string, string>>({});
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [rostersReady, setRostersReady] = useState(isEveryTeamRostersReady);
  const [look, setLook] = useComposerLook(EVERY_TEAM_LOOK_KEY);
  const [purpleFlair, setPurpleFlair] = usePurpleFlair();
  const [statsSample, setStatsSample] = useComposerStatsSample();
  const [showBa, setShowBa] = useState(false);
  const [showNames, setShowNames] = useState(false);
  const [showHistoricalLogos, setShowHistoricalLogos] = useState(false);
  const [duo, setDuo] = useState(false);
  const [gridGroup, setGridGroup] = useState<EveryTeamGridGroup>("none");
  const [partners, setPartners] = useState<EveryTeamSlots>(createEmptyEveryTeamSlots);
  const [duoSeat, setDuoSeat] = useState<EveryTeamSeat>("a");
  const [showCellStat, setShowCellStat] = useState(true);
  const [cellStatMetric, setCellStatMetric] =
    useState<EveryTeamStatMetric>("points");
  const [statRate, setStatRate] = useState<EveryTeamStatRate>("per-game");
  const [nightMetric, setNightMetric] = useState<EveryTeamNightMetric>("pts");
  const [rangeLoading, setRangeLoading] = useState(false);
  const [statsEpoch, setStatsEpoch] = useState(0);
  const [liveReady, setLiveReady] = useState(false);
  const night = useComposerNight();
  const { range, setRange } = useComposerDateRange({
    storageKey: DATE_RANGE_KEY,
    eventName: DATE_RANGE_KEY,
    fallback: () => seasonDateRange(everyTeamCurrentSeason()),
  });
  const boardSeasonRange = seasonDateRange(season);
  const useSeasonTable =
    season !== everyTeamCurrentSeason() ||
    rangesEqual(range, boardSeasonRange) ||
    rangeCoversSeasonToDate(range, season);
  const needsLiveSeason =
    season === everyTeamCurrentSeason() && statsSample === "regular";
  const postingLocked =
    rangeLoading || !rostersReady || (needsLiveSeason && !liveReady);
  const [samePosition, setSamePosition] = useState(false);
  const [fillPosition, setFillPosition] = useState("PG");
  const fillPositionFilter =
    samePosition && fillPosition !== ALL_PLAYER_FILTER ? fillPosition : null;
  const { push, undo, redo, canUndo, canRedo } = useComposerUndo<EveryTeamBoardSnapshot>();
  const wasSeasonTable = useRef(useSeasonTable);

  const bumpStatsEpoch = () => setStatsEpoch((value) => value + 1);

  const ensureLiveSeasonAverages = async () => {
    if (season !== everyTeamCurrentSeason() || statsSample !== "regular") {
      hydrateLiveSeasonAverages(null);
      setLiveReady(true);
      bumpStatsEpoch();
      return;
    }
    const rows = await fetchEspnSeasonAverages(season, statsSample);
    hydrateLiveSeasonAverages(rows.size > 0 ? rows : null);
    setLiveReady(true);
    bumpStatsEpoch();
  };

  useEffect(() => {
    document.title = "Every team graphic";
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    let cancelled = false;
    const run = async () => {
      if (season !== everyTeamCurrentSeason() || statsSample !== "regular") {
        hydrateLiveSeasonAverages(null);
        if (!cancelled) {
          setLiveReady(true);
          bumpStatsEpoch();
        }
        return;
      }
      setLiveReady(false);
      const rows = await fetchEspnSeasonAverages(season, statsSample);
      if (cancelled) {
        return;
      }
      hydrateLiveSeasonAverages(rows.size > 0 ? rows : null);
      setLiveReady(true);
      bumpStatsEpoch();
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [hydrated, season, statsSample]);

  useEffect(() => {
    if (useSeasonTable && !wasSeasonTable.current) {
      hydrateLiveWindowAverages(null);
      bumpStatsEpoch();
    }
    wasSeasonTable.current = useSeasonTable;
  }, [useSeasonTable]);

  useEffect(() => {
    void loadEveryTeamRosters()
      .then(() => {
        setRostersReady(true);
        const draft = loadDraft();
        setBrand(draft.brand);
        setTitle(draft.title);
        setSlots(draft.slots);
        setShowBa(draft.showBa === true);
        setRanked(draft.ranked === true);
        setRankedOrder(normalizeRankedOrder(draft.rankedOrder));
        setShowNames(draft.showNames === true);
        setShowCellStat(draft.showCellStat !== false);
        setCellStatMetric(parseEveryTeamStatMetric(draft.cellStatMetric));
        setStatRate(parseEveryTeamStatRate(draft.statRate));
        setShowHistoricalLogos(draft.showHistoricalLogos === true);
        setSeason(draft.season ?? everyTeamCurrentSeason());
        setCellSeasons(draft.cellSeasons ?? {});
        setDuo(draft.duo === true);
        setGridGroup(parseEveryTeamGridGroup(draft.gridGroup));
        setPartners(
          isEveryTeamSlots(draft.partners)
            ? draft.partners
            : createEmptyEveryTeamSlots(),
        );
        setHydrated(true);
      })
      .catch((error: unknown) => {
        console.error(error);
        setStatus("Could not load historical rosters.");
        setHydrated(true);
      });
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    writeJson(STORAGE_KEY, {
      brand,
      title,
      slots,
      showBa,
      ranked,
      rankedOrder,
      showNames,
      showCellStat,
      cellStatMetric,
      statRate,
      showHistoricalLogos,
      season,
      cellSeasons,
      duo,
      partners,
      gridGroup,
    });
  }, [
    brand,
    title,
    slots,
    showBa,
    ranked,
    rankedOrder,
    showNames,
    showCellStat,
    cellStatMetric,
    statRate,
    showHistoricalLogos,
    season,
    cellSeasons,
    duo,
    partners,
    gridGroup,
    hydrated,
  ]);

  const closePicker = useCallback(() => setActiveIndex(null), []);

  const snapshot = (): EveryTeamBoardSnapshot => ({
    slots,
    partners,
    rankedOrder,
    season,
    cellSeasons,
  });

  const filenameFor = (story = false) =>
    exportFilenameFromTitle(title, "every-nba-team", exportDateStamp(), story);

  const handleExport = async (story = false, square = false) => {
    const node = boardRef.current;
    if (!node) {
      setStatus("Graphic is not ready to export.");
      return;
    }
    setExporting(true);
    setStatus("Rendering PNG…");
    setActiveIndex(null);
    try {
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
      await exportEveryTeamPng(
        node,
        filenameFor(story),
        {
          brand,
          title,
          slots,
          look,
          purpleFlair,
          showBa,
          ranked,
          rankedOrder,
          showNames,
          showCellStat,
          cellStatMetric,
          cellStatRate: statRate,
          statsSample,
          showHistoricalLogos,
          season,
          cellSeasons,
          duo,
          partners,
          gridGroup,
        },
        story,
        square,
      );
      setStatus(
        square
          ? "1:1 PNG download started."
          : story
            ? "Story PNG download started."
            : "Download started.",
      );
    } catch (error) {
      console.error(error);
      setStatus("Could not export PNG.");
    } finally {
      setExporting(false);
    }
  };

  const handleResetKeepPhotos = () => {
    push(snapshot());
    setBrand(DEFAULT_BRAND);
    setTitle(DEFAULT_EVERY_TEAM_TITLE);
    setActiveIndex(null);
    setStatus("Reset — ranking kept.");
  };

  const handleReset = () => {
    if (!confirmBlankPost()) {
      return;
    }
    push(snapshot());
    setBrand(DEFAULT_BRAND);
    setTitle(DEFAULT_EVERY_TEAM_TITLE);
    setSlots(createEmptyEveryTeamSlots());
    setPartners(createEmptyEveryTeamSlots());
    setDuo(false);
    setRankedOrder(createDefaultRankedOrder());
    setSeason(everyTeamCurrentSeason());
    setCellSeasons({});
    setActiveIndex(null);
    setStatus("Blank post.");
  };

  const changeBoardSeason = (nextSeason: string) => {
    if (nextSeason === season) {
      return;
    }
    push(snapshot());
    const nextCells = { ...cellSeasons };
    Object.keys(nextCells).forEach((teamId) => {
      if (nextCells[teamId] === nextSeason) {
        delete nextCells[teamId];
      }
    });
    setSeason(nextSeason);
    setCellSeasons(nextCells);
    setSlots((current) => pruneSlotsToSeasons(current, nextSeason, nextCells));
    setPartners((current) => pruneSlotsToSeasons(current, nextSeason, nextCells));
    if (rangesEqual(range, seasonDateRange(season))) {
      setRange(seasonDateRange(nextSeason));
    }
    setStatus(`Board year ${nextSeason}. Cells without that roster cleared.`);
  };

  const applyRankedMetric = (
    metric: EveryTeamStatMetric,
    nextSlots: EveryTeamSlots,
    values: Array<number | null>,
    filledLabel: string | null,
  ) => {
    const teams = ranked
      ? normalizeRankedOrder(rankedOrder)
      : createDefaultRankedOrder();
    const result = autoSortRankedOrder(teams, values);
    const label = autoSortMetricLabel(metric, statRate);
    push(snapshot());
    if (nextSlots !== slots) {
      setSlots(nextSlots);
    }
    setRanked(true);
    setRankedOrder(result.order);
    setCellStatMetric(metric);
    setShowCellStat(true);
    if (result.ranked === 0) {
      setStatus(
        filledLabel
          ? `No ${label} leaders for this window.`
          : `No ${label} yet — last season’s table is used when this year has none. Fill players first, then sort.`,
      );
      return;
    }
    if (filledLabel) {
      setStatus(
        result.held
          ? `Filled ${filledLabel} ${label} leaders and sorted ${result.ranked}. ${result.held} without stats stayed at the bottom.`
          : `Filled ${filledLabel} teams with the ${label} leader and sorted 1–${result.ranked}.`,
      );
      return;
    }
    setStatus(
      result.held
        ? `Sorted ${result.ranked} by ${label}. ${result.held} empty or without stats stayed at the bottom.`
        : `Sorted 1–${result.ranked} by ${label}. Drag still overrides.`,
    );
  };

  const handleAutoSort = async (metric: EveryTeamStatMetric) => {
    await loadEveryTeamRosters();
    setRostersReady(true);
    if (needsLiveSeason) {
      await ensureLiveSeasonAverages();
    }
    const teams = ranked
      ? normalizeRankedOrder(rankedOrder)
      : createDefaultRankedOrder();
    applyRankedMetric(
      metric,
      slots,
      rankedMetricValues(
        teams,
        slots,
        season,
        cellSeasons,
        metric,
        statsSample,
        statRate,
      ),
      null,
    );
  };

  const handleAutoFill = async (metric: EveryTeamStatMetric) => {
    await loadEveryTeamRosters();
    setRostersReady(true);
    const teams = ranked
      ? normalizeRankedOrder(rankedOrder)
      : createDefaultRankedOrder();
    const label = autoSortMetricLabel(metric, statRate);
    if (useSeasonTable) {
      hydrateLiveWindowAverages(null);
      if (season === everyTeamCurrentSeason() && statsSample === "regular") {
        setRangeLoading(true);
        setStatus("Loading this season’s ESPN averages…");
        await ensureLiveSeasonAverages();
        setRangeLoading(false);
      }
      let fillSeason = season;
      let next = autoFillEveryTeamSlots(
        fillSeason,
        cellSeasons,
        metric,
        statsSample,
        statRate,
        fillPositionFilter,
      );
      let filled = next.filter(Boolean).length;
      let usedLastSeason = false;
      if (
        filled === 0 &&
        statsSample === "regular" &&
        !hasLiveSeasonAverages()
      ) {
        const prior = previousSeason(season);
        if (prior !== season) {
          const priorSlots = autoFillEveryTeamSlots(
            prior,
            cellSeasons,
            metric,
            statsSample,
            statRate,
            fillPositionFilter,
          );
          const priorFilled = priorSlots.filter(Boolean).length;
          if (priorFilled > 0) {
            next = priorSlots;
            filled = priorFilled;
            fillSeason = prior;
            usedLastSeason = true;
          }
        }
      }
      if (filled === 0) {
        setStatus(
          `No ${label} leaders for ${season} — last season’s table is used when this year has none.`,
        );
        return;
      }
      if (duo) {
        setPartners(
          autoFillEveryTeamPartners(
            next,
            fillSeason,
            cellSeasons,
            metric,
            statsSample,
            statRate,
            fillPositionFilter,
          ),
        );
      }
      applyRankedMetric(
        metric,
        next,
        rankedMetricValues(
          teams,
          next,
          fillSeason,
          cellSeasons,
          metric,
          statsSample,
          statRate,
        ),
        usedLastSeason
          ? `${filled} last-season (${fillSeason})`
          : String(filled),
      );
      if (usedLastSeason) {
        setStatus(
          `No ${label} yet this year — filled last season (${fillSeason}).`,
        );
      }
      return;
    }
    setRangeLoading(true);
    setStatus("Loading box scores for that date range…");
    try {
      const rows = await fetchRangeProduction(range.from, range.to);
      hydrateLiveWindowAverages(liveCountingFromRangeRows(rows));
      bumpStatsEpoch();
      const result = fillEveryTeamFromRange(
        slots,
        rows,
        metric,
        statRate,
        fillPositionFilter,
        season,
      );
      if (result.filled === 0) {
        setStatus(
          `No ${autoSortMetricLabel(metric, statRate)} lines in that date range.`,
        );
        return;
      }
      if (duo) {
        setPartners(
          fillEveryTeamPartnersFromRange(
            partners,
            result.slots,
            rows,
            metric,
            statRate,
            fillPositionFilter,
            season,
          ).slots,
        );
      }
      applyRankedMetric(
        metric,
        result.slots,
        rankedRangeMetricValues(teams, result.slots, rows, metric, statRate),
        String(result.filled),
      );
    } catch (error: unknown) {
      console.error(error);
      setStatus("Could not load that date range.");
    } finally {
      setRangeLoading(false);
    }
  };

  const handleNightFill = async (metric: EveryTeamNightMetric) => {
    setStatus("Loading last night’s box scores…");
    let rows = await night.ensureStandouts();
    if (!rows.length && night.date === night.todayIso) {
      rows = await night.ensureStandouts(night.yesterdayIso);
    }
    const result = fillEveryTeamFromNight(
      slots,
      rows,
      metric,
      fillPositionFilter,
      season,
    );
    if (result.filled === 0) {
      setStatus("No last-night lines for this date.");
      return;
    }
    hydrateLiveWindowAverages(
      liveCountingFromRangeRows(
        rows.map((row) => ({
          athleteId: row.athleteId,
          teamId: row.teamId,
          games: row.games ?? 1,
          game: row.game,
        })),
      ),
    );
    bumpStatsEpoch();
    push(snapshot());
    setSlots(result.slots);
    if (duo) {
      const second = fillEveryTeamPartnersFromNight(
        partners,
        result.slots,
        rows,
        metric,
        fillPositionFilter,
        season,
      );
      setPartners(second.partners);
    }
    setStatus(
      `Filled ${result.filled} teams with last night’s ${metric === "pra" ? "PRA" : "PTS"} leader.`,
    );
  };

  const activeTeam =
    activeIndex != null ? teamAtSlot(activeIndex, ranked, rankedOrder) : null;
  const activeSeason = activeTeam
    ? seasonForTeam(activeTeam.id, season, cellSeasons)
    : season;
  const currentId =
    activeTeam != null
      ? duo && duoSeat === "b"
        ? (partners[slotIndexForTeam(activeTeam.id)] ?? null)
        : (slots[slotIndexForTeam(activeTeam.id)] ?? null)
      : null;
  const lockedFilters =
    samePosition && fillPosition !== ALL_PLAYER_FILTER
      ? { ...EMPTY_PLAYER_FILTERS, position: fillPosition }
      : undefined;
  const rosterPlayers = useMemo(
    () =>
      activeTeam ? rosterAsTierPlayers(activeTeam.id, activeSeason) : [],
    [activeTeam, activeSeason, statsEpoch],
  );
  const missingActive =
    activeTeam != null && isMissingSeason(activeTeam.id, activeSeason);

  return (
    <div className="sc-composer">
      <ComposerToolbar
        title="Every team"
        identity={
          <>
        <label className="sc-field sc-field--wide">
          Title
          <input
            value={title}
            title={title}
            maxLength={COMPOSER_TITLE_MAX_LENGTH}
            onChange={(event) => onComposerTextChange(event, setTitle)}
          />
        </label>
        <TitlePresetSelect
          value={title}
          presets={EVERY_TEAM_TITLE_PRESETS}
          onChange={setTitle}
        />
          </>
        }
        data={
          <>
        <label className="sc-field">
          Board year
          <select
            value={season}
            title={
              season === everyTeamCurrentSeason()
                ? `${season} (current)`
                : season
            }
            aria-label="Board season"
            disabled={!rostersReady}
            onChange={(event) => changeBoardSeason(event.target.value)}
          >
            {everyTeamSeasons().map((option) => (
              <option key={option} value={option}>
                {option}
                {option === everyTeamCurrentSeason() ? " (current)" : ""}
              </option>
            ))}
          </select>
        </label>
        <ComposerStatsSampleToggle
          sample={statsSample}
          onChange={setStatsSample}
        />
        <ComposerNamesToggle
          on={showNames}
          onChange={setShowNames}
          ariaLabel="Show player names on cells"
        />
        <StripStatHud
          className="sc-hud-fill"
          on={showCellStat}
          metric={cellStatMetric}
          onToggle={setShowCellStat}
          onMetric={setCellStatMetric}
          label="Stats"
          alwaysShowMetric
        />
        <div className="sc-look" role="group" aria-label="Board order">
          <span className="sc-look__label">Order</span>
          <button
            type="button"
            className={!ranked ? "sc-chip is-on" : "sc-chip"}
            aria-pressed={!ranked}
            onClick={() => setRanked(false)}
          >
            Unranked
          </button>
          <button
            type="button"
            className={ranked ? "sc-chip is-on" : "sc-chip"}
            aria-pressed={ranked}
            onClick={() => setRanked(true)}
          >
            Ranked
          </button>
        </div>
        <label className="sc-field sc-hud-fill">
          <span className="sc-toolbar__eyebrow">Rate</span>
          <select
            value={statRate}
            aria-label="Per game, totals, or per minute"
            onChange={(event) =>
              setStatRate(parseEveryTeamStatRate(event.target.value))
            }
          >
            {EVERY_TEAM_STAT_RATES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <ComposerDateRange
          from={range.from}
          to={range.to}
          simpleSet="week"
          alwaysShowDates
          includeFullSeason
          seasonRange={boardSeasonRange}
          filling={rangeLoading}
          onChange={setRange}
        />
        <div className="sc-look sc-hud-fill" role="group" aria-label="Same position">
          <span className="sc-look__label">Same position</span>
          <button
            type="button"
            className={samePosition ? "sc-chip is-on" : "sc-chip"}
            aria-pressed={samePosition}
            aria-label="Same position on every team"
            onClick={() =>
              setSamePosition((current) => {
                if (!current && fillPosition === ALL_PLAYER_FILTER) {
                  setFillPosition("PG");
                }
                return !current;
              })
            }
          >
            {samePosition ? "On" : "Off"}
          </button>
          {samePosition ? (
            <select
              value={fillPosition}
              aria-label="Fill position"
              onChange={(event) => setFillPosition(event.target.value)}
            >
              {POSITION_FILTERS.filter(
                (option) => option.id !== ALL_PLAYER_FILTER,
              ).map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : null}
        </div>
        <div className="sc-look sc-look--sort sc-hud-fill" role="group" aria-label="Fill and sort">
          <span className="sc-look__label">Board</span>
          <button
            type="button"
            className="sc-chip"
            onClick={() => void handleAutoFill(cellStatMetric)}
            disabled={postingLocked}
            title={
              needsLiveSeason && !liveReady
                ? "Loading this season’s ESPN averages…"
                : `Fill each team’s ${autoSortMetricLabel(cellStatMetric, statRate)} leader (60% of team games)`
            }
          >
            Fill leaders
          </button>
          <button
            type="button"
            className="sc-chip"
            onClick={() => void handleAutoSort(cellStatMetric)}
            disabled={postingLocked}
            title={
              needsLiveSeason && !liveReady
                ? "Loading this season’s ESPN averages…"
                : `Sort 1–30 by ${autoSortMetricLabel(cellStatMetric, statRate)}`
            }
          >
            Sort 1–30
          </button>
        </div>
        <ComposerNightDate
          date={night.date}
          todayIso={night.todayIso}
          yesterdayIso={night.yesterdayIso}
          onChange={night.setDate}
        />
        <div className="sc-look sc-look--sort sc-hud-fill" role="group" aria-label="Fill last night">
          <span className="sc-look__label">Last night</span>
          <select
            value={nightMetric}
            aria-label="Last-night fill stat"
            onChange={(event) =>
              setNightMetric(
                event.target.value === "pra" ? "pra" : "pts",
              )
            }
          >
            <option value="pts">PTS</option>
            <option value="pra">PRA</option>
          </select>
          <button
            type="button"
            className="sc-chip"
            onClick={() => void handleNightFill(nightMetric)}
          >
            Fill last night
          </button>
        </div>
          </>
        }
        board={
          <>
        <label className="sc-field">
          <span className="sc-toolbar__eyebrow">Row breaks</span>
          <select
            value={gridGroup}
            aria-label="Conference or division row breaks"
            disabled={ranked}
            onChange={(event) =>
              setGridGroup(parseEveryTeamGridGroup(event.target.value))
            }
          >
            <option value="none">None</option>
            <option value="conference">Conference</option>
            <option value="division">Division</option>
          </select>
        </label>
        <div className="sc-look" role="group" aria-label="Two-player cells">
          <span className="sc-look__label">Duo</span>
          <button
            type="button"
            className={duo ? "sc-chip is-on" : "sc-chip"}
            aria-pressed={duo}
            aria-label="Two players per team"
            onClick={() => setDuo((on) => !on)}
          >
            {duo ? "On" : "Off"}
          </button>
          {duo ? (
            <>
              <button
                type="button"
                className={duoSeat === "a" ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={duoSeat === "a"}
                aria-label="Pick first player"
                onClick={() => setDuoSeat("a")}
              >
                Player 1
              </button>
              <button
                type="button"
                className={duoSeat === "b" ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={duoSeat === "b"}
                aria-label="Pick second player"
                onClick={() => setDuoSeat("b")}
              >
                Player 2
              </button>
            </>
          ) : null}
        </div>
        <label className="sc-field">
          <span className="sc-toolbar__eyebrow">Historical logos</span>
          <button
            type="button"
            className={showHistoricalLogos ? "sc-chip is-on" : "sc-chip"}
            aria-pressed={showHistoricalLogos}
            aria-label="Use historical team logos"
            onClick={() => setShowHistoricalLogos((on) => !on)}
          >
            {showHistoricalLogos ? "On" : "Off"}
          </button>
        </label>
        <ComposerLookToggle look={look} onChange={setLook} />
        <PurpleFlairToggle on={purpleFlair} onChange={setPurpleFlair} />
        <BaMarkToggle on={showBa} onChange={setShowBa} />
          </>
        }
        persist={
        <ComposerSaves
          storageKey="ddgm:every-team-composer:saves"
          board={{
            brand,
            title,
            slots,
            showBa,
            ranked,
            rankedOrder,
            showNames,
            showCellStat,
            cellStatMetric,
            statRate,
            showHistoricalLogos,
            season,
            cellSeasons,
            duo,
            partners,
            gridGroup,
          }}
          onLoad={(next) => {
            const nextSeason = parseEveryTeamSeason(next.season);
            const nextCells = parseCellSeasons(next.cellSeasons);
            setBrand(next.brand);
            setTitle(next.title);
            setSlots(pruneSlotsToSeasons(next.slots, nextSeason, nextCells));
            setShowBa(next.showBa === true);
            setRanked(next.ranked === true);
            setRankedOrder(normalizeRankedOrder(next.rankedOrder));
            setShowNames(next.showNames === true);
            setShowCellStat(next.showCellStat !== false);
            setCellStatMetric(parseEveryTeamStatMetric(next.cellStatMetric));
            setStatRate(parseEveryTeamStatRate(next.statRate));
            setShowHistoricalLogos(next.showHistoricalLogos === true);
            setSeason(nextSeason);
            setCellSeasons(nextCells);
            setDuo(next.duo === true);
            setGridGroup(parseEveryTeamGridGroup(next.gridGroup));
            setPartners(
              isEveryTeamSlots(next.partners)
                ? pruneSlotsToSeasons(next.partners, nextSeason, nextCells)
                : createEmptyEveryTeamSlots(),
            );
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
              const previous = undo(snapshot());
              if (previous) {
                setSlots(previous.slots);
                setPartners(previous.partners);
                setRankedOrder(normalizeRankedOrder(previous.rankedOrder));
                setSeason(previous.season);
                setCellSeasons(previous.cellSeasons);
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
              const next = redo(snapshot());
              if (next) {
                setSlots(next.slots);
                setPartners(next.partners);
                setRankedOrder(normalizeRankedOrder(next.rankedOrder));
                setSeason(next.season);
                setCellSeasons(next.cellSeasons);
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
          <button type="button" className="sc-btn sc-btn--ghost" onClick={handleReset}>
            Blank post
          </button>
          <button
            type="button"
            className="sc-btn sc-btn--ghost"
            onClick={() => {
              void copyGraphicCaption(
                everyTeamCaption(
                  title,
                  everyTeamCaptionNames(
                    slots,
                    season,
                    cellSeasons,
                    ranked,
                    rankedOrder,
                    duo ? partners : undefined,
                  ),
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
            onClick={() => void handleExport(true)}
            disabled={exporting}
          >
            Export 9:16
          </button>
          <button
            type="button"
            className="sc-btn sc-btn--ghost sc-btn--aside sc-hud-full-only"
            onClick={() => void handleExport(false, true)}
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
          <EveryTeamGraphic
            ref={boardRef}
            brand={brand}
            title={title}
            slots={slots}
            partners={partners}
            duo={duo}
            look={look}
            purpleFlair={purpleFlair}
            showBa={showBa}
            ranked={ranked}
            rankedOrder={rankedOrder}
            gridGroup={gridGroup}
            showNames={showNames}
            showCellStat={showCellStat}
            cellStatMetric={cellStatMetric}
            cellStatRate={statRate}
            statsSample={statsSample}
            showHistoricalLogos={showHistoricalLogos}
            season={season}
            cellSeasons={cellSeasons}
            activeIndex={exporting ? null : activeIndex}
            exporting={exporting}
            onBrandChange={setBrand}
            onTitleChange={setTitle}
            onSelectSlot={setActiveIndex}
            onClearSlot={(index) => {
              const team = teamAtSlot(index, ranked, rankedOrder);
              if (!team) {
                return;
              }
              push(snapshot());
              setSlots((current) => clearEveryTeamTeam(current, team.id));
              setPartners((current) => clearEveryTeamTeam(current, team.id));
            }}
            onMoveSlots={
              ranked
                ? (fromIndex, toIndex) => {
                    if (fromIndex === toIndex) {
                      return;
                    }
                    push(snapshot());
                    setRankedOrder((current) =>
                      insertRankedOrder(current, fromIndex, toIndex),
                    );
                    setActiveIndex(null);
                    setStatus(
                      "Moved the team to that rank. Numbers stay put; the rest shift.",
                    );
                  }
                : undefined
            }
          />
          </ComposerBoard>
          <p className="sc-hint">
            Each square is a fixed NBA franchise. Board year applies that
            season’s roster to every cell; a cell can override the year. Unranked
            is A–Z by city. Ranked shows 1–30 — auto-fill by a chosen stat, then
            auto-sort, or drag to insert. Downloads a 4:5 Instagram PNG — nothing is
            posted.
          </p>
          {status ? <p className="sc-status">{status}</p> : null}
        </div>
      </main>

      {activeIndex != null && activeTeam ? (
        <PlayerPicker
          key={`${activeTeam.id}-${activeSeason}`}
          heading={`Pick ${activeSeason} ${historyLabel(activeTeam.id, activeSeason)}`}
          hint={
            missingActive
              ? missingSeasonReason(activeTeam.id, activeSeason)
              : samePosition
                ? `Only ${fillPosition} on the ${activeSeason} ${historyLabel(activeTeam.id, activeSeason)} full roster, depth-chart order first. After you pick, the next empty team opens.`
                : `The ${activeSeason} ${historyLabel(activeTeam.id, activeSeason)} full roster (camp / two-way / end of bench included). Depth-chart sort is starter PG–C, then backups, then everyone else.`
          }
          currentId={currentId}
          usedLabels={usedEveryTeamLabels(
            slots,
            activeIndex,
            ranked,
            rankedOrder,
            duo ? partners : undefined,
          )}
          lockedTeam={activeTeam.id}
          lockedFilters={lockedFilters}
          rosterPlayers={rosterPlayers}
          includeCoaches
          simple
          showDepthSort
          defaultSort="depth"
          sortStorageKey={EVERY_TEAM_SORT_KEY}
          scoringLabel={`${activeSeason} per game`}
          onPick={(playerId) => {
            if (!rosterHasPlayer(activeTeam.id, activeSeason, playerId)) {
              return;
            }
            const player = getRosterPlayer(activeTeam.id, activeSeason, playerId);
            push(snapshot());
            const seat = duo ? duoSeat : "a";
            const assigned = assignEveryTeamSeat(
              slots,
              partners,
              activeTeam.id,
              playerId,
              seat,
            );
            setSlots(assigned.slots);
            setPartners(assigned.partners);
            const nextIndex = nextEmptyEveryTeamSlot(
              assigned.slots,
              activeIndex,
              ranked,
              rankedOrder,
            );
            setActiveIndex(nextIndex);
            setStatus(
              nextIndex == null
                ? `Picked ${player?.name ?? "player"}. Board filled.`
                : `Picked ${player?.name ?? "player"}. Next: ${teamAtSlot(nextIndex, ranked, rankedOrder)?.name}.`,
            );
          }}
          onClear={() => {
            push(snapshot());
            if (duo && duoSeat === "b") {
              setPartners((current) =>
                clearEveryTeamTeam(current, activeTeam.id),
              );
            } else {
              setSlots((current) => clearEveryTeamTeam(current, activeTeam.id));
            }
            setActiveIndex(null);
          }}
          onClose={closePicker}
          toolbarExtra={
            <label className="sc-field">
              Cell year
              <select
                value={activeSeason}
                aria-label={`${activeTeam.id} season override`}
                onChange={(event) => {
                  const nextSeason = event.target.value;
                  const nextCells = setCellSeason(
                    cellSeasons,
                    activeTeam.id,
                    nextSeason,
                    season,
                  );
                  push(snapshot());
                  setCellSeasons(nextCells);
                  const playerId = slots[slotIndexForTeam(activeTeam.id)];
                  const partnerId = partners[slotIndexForTeam(activeTeam.id)];
                  if (
                    playerId &&
                    !rosterHasPlayer(activeTeam.id, nextSeason, playerId)
                  ) {
                    setSlots((current) =>
                      clearEveryTeamTeam(current, activeTeam.id),
                    );
                  }
                  if (
                    partnerId &&
                    !rosterHasPlayer(activeTeam.id, nextSeason, partnerId)
                  ) {
                    setPartners((current) =>
                      clearEveryTeamTeam(current, activeTeam.id),
                    );
                  }
                  setStatus(
                    nextSeason === season
                      ? `${activeTeam.name} uses the board year ${season}.`
                      : `${activeTeam.name} overridden to ${nextSeason}.`,
                  );
                }}
              >
                {everyTeamSeasons().map((option) => (
                  <option key={option} value={option}>
                    {option}
                    {option === season ? " (board)" : ""}
                  </option>
                ))}
              </select>
            </label>
          }
        />
      ) : null}
    </div>
  );
}
