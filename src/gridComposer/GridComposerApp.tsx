import { useCallback, useEffect, useRef, useState } from "react";
import { BaMarkToggle } from "../instagramComposer/BaMarkToggle";
import { ComposerBoard } from "../instagramComposer/ComposerBoard";
import { ComposerHudSelect } from "../instagramComposer/ComposerHudSelect";
import { ComposerLookToggle } from "../instagramComposer/ComposerLookToggle";
import { ComposerNamesToggle } from "../instagramComposer/ComposerNamesToggle";
import { ComposerNightDate } from "../instagramComposer/ComposerNightDate";
import { ComposerSaves } from "../instagramComposer/ComposerSaves";
import { ComposerToolbar } from "../instagramComposer/ComposerToolbar";
import { KeepCustomPhotoDialog } from "../instagramComposer/KeepCustomPhotoDialog";
import { PhotoGradeToggle } from "../instagramComposer/PhotoGradeToggle";
import { PurpleFlairToggle } from "../instagramComposer/PurpleFlairToggle";
import { StoryCropGuide } from "../instagramComposer/StoryCropGuide";
import { confirmBlankPost } from "../instagramComposer/confirmBlankPost";
import { rememberComposerPlayer } from "../instagramComposer/composerCarry";
import { showComposerToast } from "../instagramComposer/composerFillToast";
import { useComposerLook, usePurpleFlair } from "../instagramComposer/composerLook";
import { keepComposerPhotos } from "../instagramComposer/composerPhotos";
import { exportFilenameFromTitle } from "../instagramComposer/composerPresets";
import {
  nightStandoutPickerRows,
  useComposerNight,
} from "../instagramComposer/composerNight";
import { copyGraphicCaption, graphicCaption } from "../instagramComposer/graphicCaption";
import { downloadExportPack, storyFilename } from "../instagramComposer/exportPack";
import { usePhotoGrade } from "../instagramComposer/photoGrade";
import { useComposerUndo } from "../instagramComposer/useComposerUndo";
import { onComposerTextChange } from "../instagramComposer/titleLayout";
import { readJson, writeJson } from "../lib/browserStorage";
import { dataUrlFromClipboard } from "../playerOfTheDayComposer/PhotoFrame";
import { completedNightRows } from "../playerOfTheDayComposer/nightStandouts";
import { PlayerPicker } from "../tierListComposer/PlayerPicker";
import { getPlayer } from "../tierListComposer/nbaActivePlayers";
import { GridGraphic } from "./GridGraphic";
import { exportGridPng } from "./exportGridPng";
import { renderGridCanvas } from "./renderGridCanvas";
import { GRAPHIC_HEIGHT, STORY_DESIGN_HEIGHT } from "./gridLayout";
import {
  GRID_BRAND_DEFAULT,
  GRID_BRAND_MAX,
  GRID_COL_MAX,
  GRID_COL_MIN,
  GRID_KICKER_MAX,
  GRID_PRESET_LABEL,
  GRID_PRESETS,
  GRID_ROW_MAX,
  GRID_ROW_MIN,
  GRID_STAT_KEYS,
  GRID_STAT_LABEL,
  GRID_TITLE_MAX,
  QUAD_LOOK_KEY,
  QUAD_SAVES_KEY,
  QUAD_STORAGE_KEY,
  SCRATCH_LOOK_KEY,
  SCRATCH_SAVES_KEY,
  SCRATCH_STORAGE_KEY,
  applyGridPreset,
  clearGridCell,
  defaultGridDraft,
  fillGridCellFromPlayer,
  fillGridFromStandouts,
  gridCaptionNames,
  isGridDraft,
  landCarriedGridPlayers,
  normalizeGridDraft,
  patchGridCell,
  resizeGridDraft,
  setGridPhoto,
  swapGridCells,
  type GridDraft,
  type GridKind,
  type GridPreset,
  type GridStatKey,
} from "./gridState";
import "@fontsource/montserrat/latin-900.css";
import "./gridComposer.css";

const storageFor = (kind: GridKind) =>
  kind === "quad"
    ? { draft: QUAD_STORAGE_KEY, saves: QUAD_SAVES_KEY, look: QUAD_LOOK_KEY }
    : { draft: SCRATCH_STORAGE_KEY, saves: SCRATCH_SAVES_KEY, look: SCRATCH_LOOK_KEY };

const loadDraft = (kind: GridKind): GridDraft => {
  const stored = readJson<Partial<GridDraft>>(storageFor(kind).draft);
  const base = isGridDraft(stored)
    ? normalizeGridDraft(stored, kind)
    : defaultGridDraft(kind);
  return landCarriedGridPlayers(base);
};

export function GridComposerApp({ kind }: { kind: GridKind }) {
  const keys = storageFor(kind);
  const boardRef = useRef<HTMLElement | null>(null);
  const empty = defaultGridDraft(kind);
  const [draft, setDraft] = useState<GridDraft>(empty);
  const [picker, setPicker] = useState<number | null>(null);
  const [photoTarget, setPhotoTarget] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [look, setLook] = useComposerLook(keys.look);
  const [purpleFlair, setPurpleFlair] = usePurpleFlair();
  const [photoGrade, setPhotoGrade, gradeIntensity, setGradeIntensity] =
    usePhotoGrade();
  const [storyCrop, setStoryCrop] = useState(false);
  const [keepPrompt, setKeepPrompt] = useState<{
    index: number;
    playerId: string;
    playerName: string;
  } | null>(null);
  const { push, undo, redo, canUndo, canRedo } = useComposerUndo<GridDraft>();
  const night = useComposerNight();

  useEffect(() => {
    document.title = kind === "quad" ? "2×2 graphic" : "From scratch graphic";
    setDraft(loadDraft(kind));
    setHydrated(true);
  }, [kind]);

  useEffect(() => {
    if (hydrated) {
      writeJson(keys.draft, draft);
    }
  }, [draft, hydrated, keys.draft]);

  const commitPick = (index: number, playerId: string, keepCustomPhoto: boolean) => {
    const player = getPlayer(playerId);
    if (!player) {
      return;
    }
    rememberComposerPlayer(playerId);
    push(draft);
    setDraft((current) =>
      patchGridCell(
        current,
        index,
        fillGridCellFromPlayer(current.cells[index]!, playerId, keepCustomPhoto),
      ),
    );
    setPicker(null);
    setKeepPrompt(null);
  };

  const handlePick = (index: number, playerId: string) => {
    const cell = draft.cells[index];
    const player = getPlayer(playerId);
    if (cell?.customPhoto && cell.photoSrc && player) {
      setKeepPrompt({ index, playerId, playerName: player.name });
      setPicker(null);
      return;
    }
    commitPick(index, playerId, false);
  };

  const handleExport = async (
    filename?: string,
    story = false,
    square = false,
  ) => {
    const node = boardRef.current;
    if (!node) {
      setStatus("Graphic is not ready to export.");
      return;
    }
    setExporting(true);
    try {
      await exportGridPng(
        node,
        filename ??
          exportFilenameFromTitle(
            draft.title,
            kind === "quad" ? "2x2" : "from-scratch",
          ),
        { ...draft, look, purpleFlair, photoGrade, story },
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

  const fillNight = async () => {
    setStatus("Loading this night’s box scores…");
    const standouts = await night.ensureStandouts(night.date);
    const rows = completedNightRows(standouts).slice().sort((a, b) => b.score - a.score);
    if (!rows.length) {
      showComposerToast("No completed games in that night — pick players.");
      setStatus("No box scores for that night yet — pick players.");
      return;
    }
    push(draft);
    const next = fillGridFromStandouts(draft, rows);
    const added = next.cells.filter(
      (cell, index) => cell.playerId && cell.playerId !== draft.cells[index]?.playerId,
    ).length;
    setDraft(next);
    setStatus(
      added
        ? `Filled ${added} empty photo${added === 1 ? "" : "s"}.`
        : "No empty photos to fill.",
    );
  };

  useEffect(() => {
    if (picker == null) {
      return;
    }
    void night.ensureStandouts(night.date);
  }, [picker, night.date, night.ensureStandouts]);

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (target instanceof Element && target.closest(".pod-photo")) {
        return;
      }
      void dataUrlFromClipboard(event).then((dataUrl) => {
        if (!dataUrl) {
          return;
        }
        event.preventDefault();
        const index = Math.min(
          picker ?? photoTarget,
          Math.max(0, draft.cells.length - 1),
        );
        push(draft);
        setDraft((current) =>
          patchGridCell(
            current,
            index,
            setGridPhoto(current.cells[index] ?? current.cells[0]!, dataUrl),
          ),
        );
        setStatus("Pasted photo.");
      });
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [draft, photoTarget, picker, push]);

  const closePicker = useCallback(() => setPicker(null), []);

  const layoutHud =
    kind === "scratch" ? (
      <>
        <ComposerHudSelect
          label="Layout"
          ariaLabel="Layout preset"
          value={draft.preset}
          options={GRID_PRESETS.map((preset) => ({
            value: preset,
            label: GRID_PRESET_LABEL[preset],
          }))}
          onChange={(preset: GridPreset) => {
            push(draft);
            setDraft(applyGridPreset(draft, preset));
          }}
        />
        <ComposerHudSelect
          label="Columns"
          ariaLabel="Column count"
          value={String(draft.cols) as `${number}`}
          options={Array.from({ length: GRID_COL_MAX - GRID_COL_MIN + 1 }, (_, index) => {
            const value = String(index + GRID_COL_MIN) as `${number}`;
            return { value, label: value };
          })}
          onChange={(value) => {
            const cols = Number(value);
            const columnRows = Array.from(
              { length: cols },
              (_, index) => draft.columnRows[index] ?? draft.columnRows[0] ?? 2,
            );
            push(draft);
            setDraft(resizeGridDraft(draft, cols, columnRows));
          }}
        />
        {draft.columnRows.map((rows, index) => (
          <ComposerHudSelect
            key={`col-rows-${index}`}
            label={draft.cols === 1 ? "Rows" : `Col ${index + 1}`}
            ariaLabel={
              draft.cols === 1
                ? "Row count"
                : `Photos in column ${index + 1}`
            }
            value={String(rows) as `${number}`}
            options={Array.from({ length: GRID_ROW_MAX - GRID_ROW_MIN + 1 }, (_, option) => {
              const value = String(option + GRID_ROW_MIN) as `${number}`;
              return { value, label: value };
            })}
            onChange={(value) => {
              const next = draft.columnRows.slice();
              next[index] = Number(value);
              push(draft);
              setDraft(resizeGridDraft(draft, draft.cols, next));
            }}
          />
        ))}
      </>
    ) : null;

  return (
    <div className="sc-composer">
      <ComposerToolbar
        title={kind === "quad" ? "2×2" : "From scratch"}
        identity={
          <>
            <label className="sc-field">
              Title
              <input
                value={draft.title}
                maxLength={GRID_TITLE_MAX}
                title={draft.title || "Title"}
                onChange={(event) =>
                  onComposerTextChange(event, (title) => {
                    setDraft((current) => ({
                      ...current,
                      title: title.slice(0, GRID_TITLE_MAX),
                    }));
                  }, GRID_TITLE_MAX)
                }
              />
            </label>
            {draft.showBrand ? (
              <label className="sc-field">
                Brand
                <input
                  value={draft.brand}
                  maxLength={GRID_BRAND_MAX}
                  title={draft.brand || GRID_BRAND_DEFAULT}
                  onChange={(event) =>
                    onComposerTextChange(event, (brand) => {
                      setDraft((current) => ({
                        ...current,
                        brand: brand.slice(0, GRID_BRAND_MAX),
                      }));
                    }, GRID_BRAND_MAX)
                  }
                />
              </label>
            ) : null}
            {draft.showKicker ? (
              <label className="sc-field">
                Kicker
                <input
                  value={draft.kicker}
                  maxLength={GRID_KICKER_MAX}
                  title={draft.kicker || "Kicker"}
                  onChange={(event) =>
                    onComposerTextChange(event, (kicker) => {
                      setDraft((current) => ({
                        ...current,
                        kicker: kicker.slice(0, GRID_KICKER_MAX),
                      }));
                    }, GRID_KICKER_MAX)
                  }
                />
              </label>
            ) : null}
          </>
        }
        data={
          <>
            <ComposerNightDate
              date={night.date}
              todayIso={night.todayIso}
              yesterdayIso={night.yesterdayIso}
              onChange={night.setDate}
              onFill={() => void fillNight()}
            />
            {status ? <p className="sc-toolbar__status">{status}</p> : null}
          </>
        }
        board={
          <>
            {layoutHud}
            <label className="sc-field sc-hud-simple-keep">
              <span className="sc-toolbar__eyebrow">Title</span>
              <button
                type="button"
                className={draft.showTitle ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={draft.showTitle}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    showTitle: !current.showTitle,
                  }))
                }
              >
                {draft.showTitle ? "On" : "Off"}
              </button>
            </label>
            <label className="sc-field sc-hud-simple-keep">
              <span className="sc-toolbar__eyebrow">Brand</span>
              <button
                type="button"
                className={draft.showBrand ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={draft.showBrand}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    showBrand: !current.showBrand,
                  }))
                }
              >
                {draft.showBrand ? "On" : "Off"}
              </button>
            </label>
            <label className="sc-field sc-hud-simple-keep">
              <span className="sc-toolbar__eyebrow">Kicker</span>
              <button
                type="button"
                className={draft.showKicker ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={draft.showKicker}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    showKicker: !current.showKicker,
                  }))
                }
              >
                {draft.showKicker ? "On" : "Off"}
              </button>
            </label>
            <ComposerNamesToggle
              on={draft.showNames}
              onChange={(showNames) =>
                setDraft((current) => ({ ...current, showNames }))
              }
              className="sc-hud-simple-keep"
            />
            <label className="sc-field sc-hud-simple-keep">
              <span className="sc-toolbar__eyebrow">Logos</span>
              <button
                type="button"
                className={draft.showLogos ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={draft.showLogos}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    showLogos: !current.showLogos,
                  }))
                }
              >
                {draft.showLogos ? "On" : "Off"}
              </button>
            </label>
            <label className="sc-field sc-hud-simple-keep">
              <span className="sc-toolbar__eyebrow">Team color</span>
              <button
                type="button"
                className={draft.showTeamColor ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={draft.showTeamColor}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    showTeamColor: !current.showTeamColor,
                  }))
                }
              >
                {draft.showTeamColor ? "On" : "Off"}
              </button>
            </label>
            <label className="sc-field sc-hud-simple-keep">
              <span className="sc-toolbar__eyebrow">Stats</span>
              <button
                type="button"
                className={draft.showStats ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={draft.showStats}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    showStats: !current.showStats,
                  }))
                }
              >
                {draft.showStats ? "On" : "Off"}
              </button>
            </label>
            {draft.showStats ? (
              <ComposerHudSelect
                label="Stat"
                ariaLabel="Stat"
                value={draft.statKey}
                options={GRID_STAT_KEYS.map((key) => ({
                  value: key,
                  label: GRID_STAT_LABEL[key],
                }))}
                onChange={(statKey: GridStatKey) =>
                  setDraft((current) => ({ ...current, statKey }))
                }
              />
            ) : null}
            <label className="sc-field sc-hud-simple-keep">
              <span className="sc-toolbar__eyebrow">Ranks</span>
              <button
                type="button"
                className={draft.showRanks ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={draft.showRanks}
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    showRanks: !current.showRanks,
                  }))
                }
              >
                {draft.showRanks ? "On" : "Off"}
              </button>
            </label>
            <ComposerLookToggle look={look} onChange={setLook} />
            <PurpleFlairToggle on={purpleFlair} onChange={setPurpleFlair} />
            <PhotoGradeToggle
              on={photoGrade}
              onChange={setPhotoGrade}
              intensity={gradeIntensity}
              onIntensityChange={setGradeIntensity}
            />
            <BaMarkToggle
              on={draft.showBa !== false}
              onChange={(showBa) => setDraft((current) => ({ ...current, showBa }))}
            />
            <label className="sc-field">
              <span className="sc-toolbar__eyebrow">Story crop</span>
              <button
                type="button"
                className={storyCrop ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={storyCrop}
                aria-label="Story crop check"
                onClick={() => setStoryCrop((on) => !on)}
              >
                {storyCrop ? "On" : "Off"}
              </button>
            </label>
          </>
        }
        persist={
          <ComposerSaves
            storageKey={keys.saves}
            board={draft}
            onLoad={(next) => {
              setDraft(normalizeGridDraft(next, kind));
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
                const previous = undo(draft);
                if (previous) {
                  setDraft(previous);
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
                const next = redo(draft);
                if (next) {
                  setDraft(next);
                }
              }}
              disabled={!canRedo}
            >
              Redo
            </button>
            <button
              type="button"
              className="sc-btn sc-btn--ghost"
              onClick={() => {
                push(draft);
                setDraft(keepComposerPhotos(defaultGridDraft(kind), draft));
                setStatus("Reset — photos kept.");
              }}
            >
              Reset keep photos
            </button>
            <button
              type="button"
              className="sc-btn sc-btn--ghost"
              onClick={() => {
                if (!confirmBlankPost()) {
                  return;
                }
                push(draft);
                setDraft(defaultGridDraft(kind));
                setStatus("Blank post.");
              }}
            >
              Blank post
            </button>
            <button
              type="button"
              className="sc-btn sc-btn--ghost"
              onClick={() =>
                void copyGraphicCaption(
                  graphicCaption(draft.title, gridCaptionNames(draft), [
                    draft.kicker,
                  ]),
                )
              }
            >
              Copy caption
            </button>
            <button
              type="button"
              className="sc-btn sc-btn--ghost sc-hud-full-only"
              onClick={() =>
                void handleExport(
                  exportFilenameFromTitle(
                    draft.title,
                    kind === "quad" ? "2x2" : "from-scratch",
                    "",
                    true,
                  ),
                  true,
                )
              }
              disabled={exporting}
            >
              Export 9:16
            </button>
            <button
              type="button"
              className="sc-btn sc-btn--ghost sc-btn--aside sc-hud-full-only"
              onClick={() => void handleExport(undefined, false, true)}
              disabled={exporting}
              aria-label="Export 1:1"
            >
              Export 1:1
            </button>
            <button
              type="button"
              className="sc-btn sc-btn--ghost sc-btn--pack"
              onClick={() => {
                void (async () => {
                  setExporting(true);
                  try {
                    const filename = exportFilenameFromTitle(
                      draft.title,
                      kind === "quad" ? "2x2" : "from-scratch",
                    );
                    await downloadExportPack(
                      () =>
                        renderGridCanvas(
                          { ...draft, look, purpleFlair, photoGrade },
                          2,
                        ),
                      filename,
                      [
                        {
                          filename: storyFilename(filename),
                          render: () =>
                            renderGridCanvas(
                              {
                                ...draft,
                                look,
                                purpleFlair,
                                photoGrade,
                                story: true,
                              },
                              2,
                            ),
                        },
                      ],
                      { letterbox: false },
                    );
                    setStatus("Pack download started (4:5 + 9:16 + 1:1).");
                  } finally {
                    setExporting(false);
                  }
                })();
              }}
              disabled={exporting}
            >
              Export pack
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
        <div className={storyCrop ? "sc-stage__frame is-story" : "sc-stage__frame"}>
          <ComposerBoard height={storyCrop ? STORY_DESIGN_HEIGHT : GRAPHIC_HEIGHT}>
            <GridGraphic
              ref={boardRef}
              draft={draft}
              look={look}
              purpleFlair={purpleFlair}
              photoGrade={photoGrade}
              exporting={exporting}
              story={storyCrop}
              onTitleChange={(title) =>
                setDraft((current) => ({
                  ...current,
                  title: title.slice(0, GRID_TITLE_MAX),
                }))
              }
              onBrandChange={(brand) =>
                setDraft((current) => ({
                  ...current,
                  brand: brand.slice(0, GRID_BRAND_MAX),
                }))
              }
              onKickerChange={(kicker) =>
                setDraft((current) => ({
                  ...current,
                  kicker: kicker.slice(0, GRID_KICKER_MAX),
                }))
              }
              onPan={(index, pan) =>
                setDraft((current) => patchGridCell(current, index, { pan }))
              }
              onUpload={(index, dataUrl) => {
                push(draft);
                setDraft((current) =>
                  patchGridCell(current, index, setGridPhoto(current.cells[index]!, dataUrl)),
                );
              }}
              onPick={(index) => setPicker(index)}
              onSwap={(from, to) => {
                push(draft);
                setDraft(swapGridCells(draft, from, to));
              }}
              onActivate={setPhotoTarget}
              onCellPatch={(index, patch) =>
                setDraft((current) => patchGridCell(current, index, patch))
              }
            />
            <StoryCropGuide on={storyCrop} />
          </ComposerBoard>
          <p className="sc-hint">
            {kind === "quad"
              ? "BALLACADEMY sits above the title. Click a photo to pick a player or coach, edit any name, and add extra lines under it."
              : "BALLACADEMY sits above the title. Pick a layout — 2×2, 1+3, or set columns — then pick players or coaches and edit every line of copy."}
          </p>
        </div>
      </main>
      {picker != null ? (
        <PlayerPicker
          heading={`Pick photo ${picker + 1}`}
          hint="Players and head coaches. Click a name or extra line on the graphic to edit copy."
          includeCoaches
          currentId={draft.cells[picker]?.playerId}
          usedLabels={Object.fromEntries(
            draft.cells
              .map((cell, index) =>
                cell.playerId ? [cell.playerId, String(index + 1)] : null,
              )
              .filter(Boolean) as Array<[string, string]>,
          )}
          suggested={nightStandoutPickerRows(night.standouts)}
          suggestedHeading={night.heading}
          suggestedLoading={night.loading}
          onJumpLastNight={
            night.date === night.todayIso
              ? () => night.setDate(night.yesterdayIso)
              : undefined
          }
          onClose={closePicker}
          onPick={(id) => handlePick(picker, id)}
          onClear={() => {
            push(draft);
            setDraft((current) =>
              patchGridCell(current, picker, clearGridCell(current.cells[picker]!)),
            );
            setPicker(null);
          }}
        />
      ) : null}
      {keepPrompt ? (
        <KeepCustomPhotoDialog
          playerName={keepPrompt.playerName}
          onKeep={() =>
            commitPick(keepPrompt.index, keepPrompt.playerId, true)
          }
          onReplace={() =>
            commitPick(keepPrompt.index, keepPrompt.playerId, false)
          }
          onClose={() => setKeepPrompt(null)}
        />
      ) : null}
    </div>
  );
}

export function QuadComposerApp() {
  return <GridComposerApp kind="quad" />;
}

export function ScratchComposerApp() {
  return <GridComposerApp kind="scratch" />;
}
