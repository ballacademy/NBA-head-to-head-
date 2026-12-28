import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { rememberComposerPlayer } from "../instagramComposer/composerCarry";
import { pickerHighlightIndex } from "../instagramComposer/pickerKeyboard";
import { useDialogA11y } from "../hooks/useDialogA11y";
import { closeComposerScrim } from "../instagramComposer/closeComposerScrim";
import { usedChipLabel } from "../instagramComposer/pickerUsed";
import {
  filterSuggestedPickerRows,
  type SuggestedPickerSort,
} from "../instagramComposer/pickerSuggested";
import {
  BLANK_PERSON_LABEL,
  newBlankPersonId,
} from "../instagramComposer/blankPerson";
import { withCoaches } from "../instagramComposer/nbaCoaches";
import { readJson, writeJson } from "../lib/browserStorage";
import { fetchEspnSeasonAverages } from "../everyTeamComposer/espnSeasonAverages";
import {
  everyTeamCurrentSeason,
  hydrateLiveSeasonAverages,
  isEveryTeamRostersReady,
  loadEveryTeamRosters,
  withRosterDepth,
} from "../everyTeamComposer/historicalRosters";
import { FilterRange, FilterSelect } from "./PlayerFilterBar";
import { collegeHeadshotUrl } from "./PlayerHeadshot";
import {
  AGE_SPAN,
  ALL_PLAYER_FILTER,
  ALL_STAR_FILTERS,
  DRAFT_CLASS_FILTERS,
  EMPTY_PLAYER_FILTERS,
  EXPERIENCE_SPAN,
  HEIGHT_SPAN,
  MINUTES_SPAN,
  NBA_ACTIVE_PLAYERS,
  PLAYER_SCORING_SOURCE,
  PLAYER_SORT_KEY,
  POINTS_SPAN,
  POSITION_FILTERS,
  ROLE_FILTERS,
  depthChartLabel,
  formatHeightInches,
  formatPpg,
  parsePlayerPickerSort,
  searchPlayers,
  sortPlayers,
  type PlayerPickerSort,
  type PlayerSearchFilters,
  type NumberRange,
  type TierPlayer,
} from "./nbaActivePlayers";
import { overlayCountingStats, statsWindowLabel } from "./statsWindow";

interface PlayerPickerProps {
  heading: string;
  hint?: string;
  currentId?: string | null;
  usedLabels: Record<string, string>;
  clearLabel?: string;
  clearAriaLabel?: string;
  /** Toolbar chip next to Blank person (POTD abstain / No player). */
  showClearChip?: boolean;
  /** When set, the picker is locked to this club’s roster. */
  lockedTeam?: string;
  /** Board-level filters for the player tier list. Search still runs here. */
  lockedFilters?: PlayerSearchFilters;
  /** Season roster instead of the current NBA catalog. */
  rosterPlayers?: TierPlayer[];
  /** Include current and former (since 2019-20) head coaches. */
  includeCoaches?: boolean;
  /** Hide age/draft filters; keep search, position, and sort. */
  simple?: boolean;
  sortStorageKey?: string;
  defaultSort?: PlayerPickerSort;
  showDepthSort?: boolean;
  scoringLabel?: string;
  toolbarExtra?: ReactNode;
  suggested?: Array<{
    id: string;
    badge?: string;
    meta?: string;
    live?: boolean;
  }>;
  suggestedHeading?: string;
  suggestedLoading?: boolean;
  suggestedEmpty?: string;
  extraSuggested?: Array<{
    id: string;
    badge?: string;
    meta?: string;
    live?: boolean;
  }>;
  extraSuggestedHeading?: string;
  extraSuggestedLoading?: boolean;
  extraSuggestedEmpty?: string;
  onJumpLastNight?: () => void;
  onPick: (
    playerId: string,
    recs?: "standouts" | "rough-night",
  ) => void;
  onClear?: () => void;
  onClose: () => void;
}

export function PlayerPicker({
  heading,
  hint = "Search a player or coach, pick Blank person to upload a photo and type a name.",
  currentId = null,
  usedLabels,
  clearLabel = "Clear slot",
  clearAriaLabel,
  showClearChip = false,
  lockedTeam,
  lockedFilters,
  rosterPlayers,
  includeCoaches = true,
  simple = false,
  sortStorageKey = PLAYER_SORT_KEY,
  defaultSort,
  showDepthSort = false,
  scoringLabel,
  toolbarExtra,
  suggested = [],
  suggestedHeading,
  suggestedLoading = false,
  suggestedEmpty,
  extraSuggested = [],
  extraSuggestedHeading,
  extraSuggestedLoading = false,
  extraSuggestedEmpty,
  onJumpLastNight,
  onPick,
  onClear,
  onClose,
}: PlayerPickerProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [recsStrip, setRecsStrip] = useState<"standouts" | "rough-night">(
    "standouts",
  );
  const [sort, setSort] = useState<PlayerPickerSort>(() => {
    const storedRaw = readJson(sortStorageKey);
    if (storedRaw == null) {
      return defaultSort ?? "name";
    }
    const stored = parsePlayerPickerSort(storedRaw);
    if (!showDepthSort && stored === "depth") {
      return defaultSort ?? "name";
    }
    return stored;
  });
  const [recSort, setRecSort] = useState<SuggestedPickerSort>(() => {
    const storedRaw = readJson(sortStorageKey);
    if (storedRaw == null) {
      return "night";
    }
    const stored = parsePlayerPickerSort(storedRaw);
    return stored === "points" ? "points" : "night";
  });
  const [localFilters, setLocalFilters] = useState<PlayerSearchFilters>({
    ...EMPTY_PLAYER_FILTERS,
    team: lockedTeam ?? ALL_PLAYER_FILTER,
  });
  const [depthReady, setDepthReady] = useState(isEveryTeamRostersReady);
  const [liveEpoch, setLiveEpoch] = useState(0);
  const boardFilters = lockedFilters ?? localFilters;
  const hideBoardFilters = Boolean(lockedFilters);
  const applySort = (next: PlayerPickerSort) => {
    setSort(next);
    setRecSort(next);
  };

  useDialogA11y({
    open: true,
    onClose,
    containerRef: dialogRef,
    initialFocusRef: dialogRef,
    lockScroll: true,
  });

  useEffect(() => {
    writeJson(sortStorageKey, sort);
  }, [sort, sortStorageKey]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        if (!isEveryTeamRostersReady()) {
          await loadEveryTeamRosters();
        }
        if (cancelled) {
          return;
        }
        setDepthReady(true);
        const rows = await fetchEspnSeasonAverages(
          everyTeamCurrentSeason(),
          "regular",
        );
        if (cancelled) {
          return;
        }
        hydrateLiveSeasonAverages(rows.size > 0 ? rows : null);
        setLiveEpoch((value) => value + 1);
      } catch {
        if (!cancelled) {
          setDepthReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  type PickerSuggestedRow = {
    id: string;
    badge?: string;
    meta?: string;
    live?: boolean;
    player: TierPlayer;
  };
  const resolveSuggested = (
    rows: Array<{ id: string; badge?: string; meta?: string; live?: boolean }>,
  ): PickerSuggestedRow[] =>
    rows
      .map((row) => {
        const player =
          (rosterPlayers ?? NBA_ACTIVE_PLAYERS).find(
            (item) => item.id === row.id,
          ) ?? null;
        return player ? { ...row, player } : null;
      })
      .filter((row): row is PickerSuggestedRow => Boolean(row));
  const suggestedRows = useMemo(
    () => resolveSuggested(suggested),
    [suggested, rosterPlayers],
  );
  const extraSuggestedRows = useMemo(
    () => resolveSuggested(extraSuggested),
    [extraSuggested, rosterPlayers],
  );
  const standoutHeading = suggestedHeading ?? "Standouts";
  const dudHeading = extraSuggestedHeading ?? "Rough night";
  const hasRecToggle =
    extraSuggestedHeading != null ||
    extraSuggested.length > 0 ||
    extraSuggestedLoading;
  const showDudRecs = hasRecToggle && recsStrip === "rough-night";
  const recRows = useMemo(
    () =>
      filterSuggestedPickerRows(
        showDudRecs ? extraSuggestedRows : suggestedRows,
        {
          query,
          filters: {
            ...boardFilters,
            team: lockedTeam ?? boardFilters.team,
          },
          sort: recSort,
        },
      ),
    [
      showDudRecs,
      extraSuggestedRows,
      suggestedRows,
      query,
      boardFilters,
      lockedTeam,
      recSort,
    ],
  );
  const recLoading = showDudRecs ? extraSuggestedLoading : suggestedLoading;
  const recHeading = showDudRecs ? dudHeading : standoutHeading;
  const recEmpty = showDudRecs
    ? extraSuggestedEmpty ?? "No rough nights for this slate yet."
    : suggestedEmpty ?? "No standouts for this night yet.";
  const hasRecChrome =
    hasRecToggle ||
    suggestedLoading ||
    suggestedRows.length > 0 ||
    suggestedHeading != null;
  const showRecsSection = hasRecChrome;
  const showSuggested = recRows.length > 0 && showRecsSection;
  const recIds = useMemo(
    () => new Set(showSuggested ? recRows.map((row) => row.id) : []),
    [showSuggested, recRows],
  );

  const handlePick = (
    playerId: string,
    recs?: "standouts" | "rough-night",
  ) => {
    rememberComposerPlayer(playerId);
    onPick(playerId, recs);
  };

  const pickBlankPerson = () => {
    handlePick(newBlankPersonId());
  };

  const players = useMemo(() => {
    const catalog = includeCoaches
      ? withCoaches(rosterPlayers ?? NBA_ACTIVE_PLAYERS)
      : (rosterPlayers ?? NBA_ACTIVE_PLAYERS);
    const withDepth = overlayCountingStats(withRosterDepth(catalog), boardFilters);
    return sortPlayers(
      searchPlayers(
        query,
        {
          ...boardFilters,
          team: lockedTeam ?? boardFilters.team,
        },
        withDepth,
      ),
      sort,
    );
  }, [
    query,
    boardFilters,
    lockedTeam,
    sort,
    rosterPlayers,
    includeCoaches,
    depthReady,
    liveEpoch,
  ]);

  const restPlayers = players.filter((player) => !recIds.has(player.id));
  const visibleIds = useMemo(
    () => [
      "blank",
      ...(showSuggested ? recRows.map((row) => row.id) : []),
      ...restPlayers.map((player) => player.id),
    ],
    [showSuggested, recRows, restPlayers],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [query, visibleIds.join("|")]);

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) =>
        pickerHighlightIndex(
          visibleIds.length,
          current,
          event.key === "ArrowDown" ? 1 : -1,
        ),
      );
      return;
    }
    if (event.key === "Enter") {
      const id = visibleIds[Math.max(0, activeIndex)];
      if (!id) {
        return;
      }
      event.preventDefault();
      if (id === "blank") {
        pickBlankPerson();
        return;
      }
      const recOffset = 1;
      const fromSuggested =
        showSuggested &&
        activeIndex >= recOffset &&
        activeIndex < recOffset + recRows.length;
      handlePick(
        id,
        fromSuggested
          ? showDudRecs
            ? "rough-night"
            : "standouts"
          : undefined,
      );
    }
  };

  const scoringSeasonLabel = statsWindowLabel(boardFilters);
  const setLocalRange =
    (
      key:
        | "ageRange"
        | "heightRange"
        | "experienceRange"
        | "pointsRange"
        | "minutesRange",
    ) =>
    (range: NumberRange) => {
      setLocalFilters((current) => ({ ...current, [key]: range }));
    };

  return (
    <div
      className="sc-picker-scrim"
      onClick={(event) => closeComposerScrim(event, onClose)}
    >
      <div
        ref={dialogRef}
        className={[
          "sc-picker",
          "sc-picker--players",
          filtersOpen ? "is-filters-open" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sc-picker-title"
        tabIndex={-1}
      >
        <div className="sc-picker__top">
          <div>
            <h2 id="sc-picker-title">{heading}</h2>
            <p>{hint}</p>
          </div>
          <button type="button" className="sc-picker__close" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="sc-picker__toolbar">
          <label className="sc-picker__search">
            Search
            <input
              type="search"
              value={query}
              placeholder={
                lockedTeam ? "Search this roster…" : "Name or team (LAL, Curry…)"
              }
              enterKeyHint="search"
              autoComplete="off"
              onChange={(event) => setQuery(event.target.value)}
              onFocus={(event) =>
                event.currentTarget.scrollIntoView({
                  block: "nearest",
                  inline: "nearest",
                })
              }
              onKeyDown={onSearchKeyDown}
            />
          </label>
          <div className="sc-picker__sort" role="group" aria-label="Sort players">
            <span>Sort</span>
            <button
              type="button"
              className={sort === "name" ? "sc-chip is-on" : "sc-chip"}
              aria-pressed={sort === "name"}
              onClick={() => applySort("name")}
            >
              Name
            </button>
            <button
              type="button"
              className={sort === "points" ? "sc-chip is-on" : "sc-chip"}
              aria-pressed={sort === "points"}
              onClick={() => applySort("points")}
            >
              Points
            </button>
            {showDepthSort ? (
              <button
                type="button"
                className={sort === "depth" ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={sort === "depth"}
                onClick={() => applySort("depth")}
              >
                Depth chart
              </button>
            ) : null}
            <span
              className="sc-picker__sort-source"
              title={
                hasRecChrome
                  ? "Gold recs sort by that night’s PTS. Catalog below stays season PPG."
                  : scoringLabel ??
                    `${PLAYER_SCORING_SOURCE} · ${scoringSeasonLabel} PPG`
              }
            >
              {hasRecChrome
                ? "Night PTS"
                : (scoringLabel ?? `${scoringSeasonLabel} PPG`)}
            </span>
            <button
              type="button"
              className={activeIndex === 0 ? "sc-chip is-on" : "sc-chip"}
              aria-label={BLANK_PERSON_LABEL}
              onClick={pickBlankPerson}
            >
              Blank person
            </button>
            {onClear && showClearChip ? (
              <button
                type="button"
                className="sc-chip"
                aria-label={clearAriaLabel ?? clearLabel}
                onClick={() => onClear()}
              >
                {clearLabel}
              </button>
            ) : null}
            {hideBoardFilters ? null : (
              <button
                type="button"
                className={
                  filtersOpen
                    ? "sc-chip is-on sc-picker__filters-toggle"
                    : "sc-chip sc-picker__filters-toggle"
                }
                aria-pressed={filtersOpen}
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((open) => !open)}
              >
                Filters
              </button>
            )}
          </div>
          {toolbarExtra}
        </div>
        {showRecsSection ? (
          <div
            className={
              showDudRecs
                ? "sc-picker__suggested sc-picker__suggested--dud"
                : "sc-picker__suggested"
            }
          >
            <div className="sc-picker__suggested-head">
              {hasRecToggle ? (
                <div className="sc-look sc-picker__recs" role="group" aria-label="Recs">
                  <button
                    type="button"
                    className={
                      recsStrip === "standouts" ? "sc-chip is-on" : "sc-chip"
                    }
                    aria-pressed={recsStrip === "standouts"}
                    onClick={() => setRecsStrip("standouts")}
                  >
                    Standouts
                  </button>
                  <button
                    type="button"
                    className={
                      recsStrip === "rough-night" ? "sc-chip is-on" : "sc-chip"
                    }
                    aria-pressed={recsStrip === "rough-night"}
                    onClick={() => setRecsStrip("rough-night")}
                  >
                    Rough night
                  </button>
                </div>
              ) : (
                <p className="sc-picker__suggested-label">
                  {recHeading}
                  {` · ${recRows.length}`}
                </p>
              )}
              <div
                className="sc-look sc-picker__rec-sort"
                role="group"
                aria-label="Filter last night’s best"
              >
                <button
                  type="button"
                  className={recSort === "name" ? "sc-chip is-on" : "sc-chip"}
                  aria-pressed={recSort === "name"}
                  aria-label="Filter recs by name"
                  onClick={() => applySort("name")}
                >
                  Name
                </button>
                <button
                  type="button"
                  className={recSort === "points" ? "sc-chip is-on" : "sc-chip"}
                  aria-pressed={recSort === "points"}
                  aria-label="Filter recs by points"
                  onClick={() => applySort("points")}
                >
                  Points
                </button>
              </div>
            </div>
            {recLoading && recRows.length === 0 ? (
              <p className="sc-picker__suggested-status">Loading box scores…</p>
            ) : recRows.length === 0 ? (
              <div className="sc-picker__suggested-empty">
                <p className="sc-picker__suggested-status">
                  {query.trim()
                    ? "No last-night lines match that name."
                    : recEmpty}
                </p>
                {onJumpLastNight && !showDudRecs ? (
                  <button
                    type="button"
                    className="sc-chip"
                    aria-label="Last night"
                    onClick={onJumpLastNight}
                  >
                    Last night
                  </button>
                ) : null}
              </div>
            ) : (
              <div
                className="sc-picker__grid sc-picker__grid--suggested"
                aria-label={recHeading}
              >
                {recRows.map((row, index) => (
                  <PlayerButton
                    key={`${showDudRecs ? "dud" : "sug"}-${row.id}`}
                    player={row.player}
                    currentId={currentId}
                    usedLabel={usedLabels[row.id]}
                    showPpg={recSort === "points"}
                    showDepth={sort === "depth"}
                    badge={row.badge}
                    metaOverride={row.meta}
                    live={row.live}
                    deserving={!showDudRecs}
                    dud={showDudRecs}
                    highlighted={activeIndex === index + 1}
                    onPick={(id) =>
                      handlePick(id, showDudRecs ? "rough-night" : "standouts")
                    }
                  />
                ))}
              </div>
            )}
          </div>
        ) : null}
        <div
          className={
            hideBoardFilters
              ? "sc-picker__filters-slot is-hint"
              : "sc-picker__filters-slot"
          }
        >
        {hideBoardFilters ? (
          <p className="sc-picker__filter-hint">
            {simple
              ? "Same position on every team. Depth chart is starter, then backups, for that season."
              : `Showing the board’s filtered roster. Name search still applies.
            Points sort uses ${scoringSeasonLabel} PPG.`}
          </p>
        ) : simple ? (
          <div className="sc-picker__board-filters">
            <p className="sc-picker__filter-hint">
              Depth chart is starter PG–C, then backup PG–C, from that season’s
              roster slots.
            </p>
            <div className="sc-picker__dropdowns sc-picker__dropdowns--locked">
              <FilterSelect
                label="Position"
                value={localFilters.position ?? ALL_PLAYER_FILTER}
                options={POSITION_FILTERS}
                onChange={(event) =>
                  setLocalFilters((current) => ({
                    ...current,
                    position: event.target.value,
                  }))
                }
              />
              <FilterSelect
                label="Role"
                value={localFilters.role ?? ALL_PLAYER_FILTER}
                options={ROLE_FILTERS}
                onChange={(event) =>
                  setLocalFilters((current) => ({
                    ...current,
                    role: event.target.value,
                  }))
                }
              />
            </div>
          </div>
        ) : (
          <div className="sc-picker__board-filters">
            <div className="sc-player-filters__ranges">
              <FilterRange
                label="Age"
                span={AGE_SPAN}
                value={localFilters.ageRange}
                onChange={setLocalRange("ageRange")}
              />
              <FilterRange
                label="Height"
                span={HEIGHT_SPAN}
                value={localFilters.heightRange}
                format={formatHeightInches}
                onChange={setLocalRange("heightRange")}
              />
              <FilterRange
                label="Experience"
                span={EXPERIENCE_SPAN}
                value={localFilters.experienceRange}
                format={(years) => `${years}y`}
                onChange={setLocalRange("experienceRange")}
              />
              <FilterRange
                label="Points"
                span={POINTS_SPAN}
                value={localFilters.pointsRange}
                format={(value) => `${value} PPG`}
                onChange={setLocalRange("pointsRange")}
              />
              <FilterRange
                label="Minutes"
                span={MINUTES_SPAN}
                value={localFilters.minutesRange}
                format={(value) => `${value} MPG`}
                onChange={setLocalRange("minutesRange")}
              />
            </div>
            <div
              className={
                lockedTeam
                  ? "sc-picker__dropdowns sc-picker__dropdowns--locked"
                  : "sc-picker__dropdowns"
              }
            >
              <FilterSelect
                label="Position"
                value={localFilters.position ?? ALL_PLAYER_FILTER}
                options={POSITION_FILTERS}
                onChange={(event) =>
                  setLocalFilters((current) => ({
                    ...current,
                    position: event.target.value,
                  }))
                }
              />
              <FilterSelect
                label="Role"
                value={localFilters.role ?? ALL_PLAYER_FILTER}
                options={ROLE_FILTERS}
                onChange={(event) =>
                  setLocalFilters((current) => ({
                    ...current,
                    role: event.target.value,
                  }))
                }
              />
              <FilterSelect
                label="Draft class"
                value={localFilters.draftClass ?? ALL_PLAYER_FILTER}
                options={DRAFT_CLASS_FILTERS}
                onChange={(event) =>
                  setLocalFilters((current) => ({
                    ...current,
                    draftClass: event.target.value,
                  }))
                }
              />
              <FilterSelect
                label="All-Star"
                value={localFilters.allStar ?? ALL_PLAYER_FILTER}
                options={ALL_STAR_FILTERS}
                onChange={(event) =>
                  setLocalFilters((current) => ({
                    ...current,
                    allStar: event.target.value,
                  }))
                }
              />
            </div>
          </div>
        )}
        </div>
        <div
          className={
            showSuggested
              ? "sc-picker__grid sc-picker__grid--rest"
              : "sc-picker__grid"
          }
        >
          {restPlayers.map((player, index) => (
            <PlayerButton
              key={player.id}
              player={player}
              currentId={currentId}
              usedLabel={usedLabels[player.id]}
              showPpg={sort === "points"}
              showDepth={sort === "depth"}
              ppgEmptyLabel={simple ? "No stats" : undefined}
              highlighted={
                activeIndex ===
                1 + (showSuggested ? recRows.length : 0) + index
              }
              onPick={handlePick}
            />
          ))}
        </div>
        <div className="sc-picker__footer">
          <p className="sc-picker__count">
            {restPlayers.length + (showSuggested ? recRows.length : 0)}{" "}
            {includeCoaches ? "people" : "players"}
          </p>
          <button
            type="button"
            className="sc-btn sc-btn--ghost"
            onClick={() => onClear?.()}
            disabled={!onClear}
            aria-label={clearAriaLabel ?? clearLabel}
          >
            {clearLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function PlayerButton({
  player,
  currentId,
  usedLabel,
  showPpg,
  showDepth,
  ppgEmptyLabel,
  badge,
  metaOverride,
  deserving = false,
  dud = false,
  live = false,
  highlighted = false,
  onPick,
}: {
  player: TierPlayer;
  currentId: string | null;
  usedLabel?: string;
  showPpg: boolean;
  showDepth: boolean;
  ppgEmptyLabel?: string;
  badge?: string;
  metaOverride?: string;
  deserving?: boolean;
  dud?: boolean;
  live?: boolean;
  highlighted?: boolean;
  onPick: (playerId: string) => void;
}) {
  const isCurrent = currentId === player.id;
  const isUsed = Boolean(usedLabel) && !isCurrent;
  const identity = showPpg
    ? `${player.team} · ${formatPpg(player.ppg, ppgEmptyLabel)}`
    : showDepth
      ? `${player.team} · ${depthChartLabel(player)}`
      : player.role === "coach"
        ? `${player.team} · HC`
        : `${player.team} · ${player.position}`;
  const meta = metaOverride || (isCurrent ? "This slot" : identity);

  return (
    <button
      type="button"
      className={[
        "sc-team",
        isUsed ? "is-used" : "",
        isCurrent ? "is-current" : "",
        deserving && !dud && !live ? "is-deserving" : "",
        dud && !live ? "is-dud" : "",
        live ? "is-live" : "",
        highlighted ? "is-active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label={
        isUsed
          ? `${player.name}, already on the board, ${usedLabel}`
          : player.name
      }
      onClick={() => onPick(player.id)}
    >
      <span className="sc-team__shot">
        <img
          className="tl-picker-mug"
          src={player.headshotUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(event) => {
            const fallback = collegeHeadshotUrl(player.headshotUrl);
            if (fallback && event.currentTarget.src !== fallback) {
              event.currentTarget.src = fallback;
            }
          }}
        />
        {isUsed ? (
          <span className="sc-team__taken-mark" aria-hidden="true">
            ✓
          </span>
        ) : null}
      </span>
      <span>
        <span className="sc-team__name">{player.name}</span>
        <span className="sc-team__meta">{meta}</span>
        {live ? (
          <span className="sc-team__live" aria-label="Live in game">
            LIVE / IN GAME
          </span>
        ) : badge ? (
          <span className="sc-team__badge">{badge}</span>
        ) : null}
        {isUsed && usedLabel ? (
          <span className="sc-team__used">{usedChipLabel(usedLabel)}</span>
        ) : null}
      </span>
    </button>
  );
}
