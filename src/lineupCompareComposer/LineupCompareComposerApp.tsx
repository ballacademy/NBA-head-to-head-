import { useCallback, useEffect, useRef, useState } from "react";
import { BaMarkToggle } from "../instagramComposer/BaMarkToggle";
import { ComposerBoard } from "../instagramComposer/ComposerBoard";
import { ComposerHudSelect } from "../instagramComposer/ComposerHudSelect";
import { ComposerLookToggle } from "../instagramComposer/ComposerLookToggle";
import { ComposerSaves } from "../instagramComposer/ComposerSaves";
import { ComposerToolbar } from "../instagramComposer/ComposerToolbar";
import { KeepCustomPhotoDialog } from "../instagramComposer/KeepCustomPhotoDialog";
import { PhotoGradeToggle } from "../instagramComposer/PhotoGradeToggle";
import { PurpleFlairToggle } from "../instagramComposer/PurpleFlairToggle";
import { StoryCropGuide } from "../instagramComposer/StoryCropGuide";
import { confirmBlankPost } from "../instagramComposer/confirmBlankPost";
import { rememberComposerPlayer } from "../instagramComposer/composerCarry";
import {
  LINEUP_COMPARE_LOOK_KEY,
  useComposerLook,
  usePurpleFlair,
} from "../instagramComposer/composerLook";
import { keepComposerPhotos } from "../instagramComposer/composerPhotos";
import { exportFilenameFromTitle } from "../instagramComposer/composerPresets";
import {
  copyGraphicCaption,
  graphicCaption,
} from "../instagramComposer/graphicCaption";
import {
  downloadExportPack,
  squareFilename,
  storyFilename,
} from "../instagramComposer/exportPack";
import { usePhotoGrade } from "../instagramComposer/photoGrade";
import { ComposerStatsSampleToggle } from "../instagramComposer/ComposerStatsSampleToggle";
import { useComposerStatsSample } from "../instagramComposer/composerStatsSample";
import { useComposerUndo } from "../instagramComposer/useComposerUndo";
import { hydrateJsonStorage, readJson, writeJson } from "../lib/browserStorage";
import { dataUrlFromClipboard } from "../playerOfTheDayComposer/PhotoFrame";
import {
  GRAPHIC_HEIGHT,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";
import { getTeam } from "../standingsComposer/teams";
import { PlayerPicker } from "../tierListComposer/PlayerPicker";
import { getPlayer } from "../tierListComposer/nbaActivePlayers";
import {
  everyTeamCurrentSeason,
  everyTeamSeasons,
  loadEveryTeamRosters,
  parseEveryTeamSeason,
} from "../everyTeamComposer/historicalRosters";
import { LineupCompareGraphic } from "./LineupCompareGraphic";
import { exportLineupComparePng } from "./exportLineupComparePng";
import { renderLineupCompareCanvas } from "./renderLineupCompareCanvas";
import {
  applyLineupComparePlayer,
  defaultLineupCompareDraft,
  fillLineupCompareSide,
  hasCustomLineupComparePhoto,
  isLineupCompareDraft,
  LC_ACCENT_MAX,
  LC_SLOT_OPTIONS,
  LC_TITLE_MAX,
  LINEUP_COMPARE_SAVES_KEY,
  LINEUP_COMPARE_STORAGE_KEY,
  LINEUP_COMPARE_TEAM_OPTIONS,
  lineupCompareCaption,
  listTeamStarters,
  lineupCompareSlotCount,
  normalizeLineupCompareDraft,
  emptyLineupCompareSlot,
  setLineupCompareSlotCount,
  patchLineupCompareSide,
  patchLineupCompareSlot,
  setLineupComparePhoto,
  setLineupCompareSideTeam,
  swapLineupCompareSlots,
  type LineupCompareDraft,
} from "./lineupCompareState";
import "@fontsource/montserrat/latin-900.css";
import "./lineupCompareComposer.css";

const LOOK_KEY = LINEUP_COMPARE_LOOK_KEY;

const loadDraft = (): LineupCompareDraft => {
  const stored = readJson<Partial<LineupCompareDraft>>(
    LINEUP_COMPARE_STORAGE_KEY,
  );
  if (isLineupCompareDraft(stored)) {
    return normalizeLineupCompareDraft(stored);
  }
  return defaultLineupCompareDraft(everyTeamCurrentSeason());
};

export function LineupCompareComposerApp() {
  const boardRef = useRef<HTMLElement | null>(null);
  const [draft, setDraft] = useState<LineupCompareDraft>(() =>
    defaultLineupCompareDraft(everyTeamCurrentSeason()),
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSide, setPickerSide] = useState(0);
  const [pickerCol, setPickerCol] = useState(0);
  const [photoTarget, setPhotoTarget] = useState({ side: 0, col: 0 });
  const [exporting, setExporting] = useState(false);
  const [filling, setFilling] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [look, setLook] = useComposerLook(LOOK_KEY);
  const [purpleFlair, setPurpleFlair] = usePurpleFlair();
  const [photoGrade, setPhotoGrade, gradeIntensity, setGradeIntensity] =
    usePhotoGrade();
  const [statsSample, setStatsSample] = useComposerStatsSample();
  const [storyCrop, setStoryCrop] = useState(false);
  const [keepPrompt, setKeepPrompt] = useState<{
    side: number;
    col: number;
    playerId: string;
    playerName: string;
  } | null>(null);
  const { push, undo, redo, canUndo, canRedo } =
    useComposerUndo<LineupCompareDraft>();

  useEffect(() => {
    document.title = "Lineup compare";
    void hydrateJsonStorage().then(() => {
      setDraft(loadDraft());
      setHydrated(true);
    });
    void loadEveryTeamRosters().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (hydrated) {
      writeJson(LINEUP_COMPARE_STORAGE_KEY, draft);
    }
  }, [draft, hydrated]);

  const closePicker = useCallback(() => setPickerOpen(false), []);

  const commitPick = (
    side: number,
    col: number,
    playerId: string,
    keepPhoto: boolean,
  ) => {
    const player = getPlayer(playerId);
    if (!player) {
      return;
    }
    rememberComposerPlayer(playerId);
    push(draft);
    setDraft((current) =>
      applyLineupComparePlayer(current, side, col, player, keepPhoto),
    );
    setKeepPrompt(null);
    setPickerOpen(false);
  };

  const fillSide = (sideIndex: number) => {
    const teamId = draft.sides[sideIndex]?.teamId;
    if (!teamId) {
      setStatus("Pick a team first — Fill never invents a series.");
      return;
    }
    setFilling(true);
    void loadEveryTeamRosters()
      .then(() => {
        const starters = listTeamStarters(
          teamId,
          draft.season || everyTeamCurrentSeason(),
          statsSample,
        );
        push(draft);
        setDraft((current) =>
          fillLineupCompareSide(
            current,
            sideIndex,
            starters,
            current.sides[sideIndex]!.slots.some(hasCustomLineupComparePhoto),
          ),
        );
        const name = getTeam(teamId)?.name ?? teamId;
        setStatus(
          starters.length
            ? `Filled ${name} current starting five from ESPN. Title unchanged.`
            : `No ESPN starters for ${name}.`,
        );
      })
      .catch((error: unknown) => {
        console.error(error);
        setStatus("Couldn't load stats — try the fill again.");
      })
      .finally(() => setFilling(false));
  };

  const renderInput = () => ({ ...draft, look, purpleFlair, photoGrade });
  const filenameFor = () =>
    exportFilenameFromTitle(
      draft.title.replace(/\n/g, " "),
      "lineup-compare",
      draft.season,
    );

  const handleExport = async (story = false, square = false) => {
    const node = boardRef.current;
    if (!node) {
      setStatus("Graphic is not ready to export.");
      return;
    }
    setExporting(true);
    try {
      await exportLineupComparePng(
        node,
        filenameFor(),
        renderInput(),
        story,
        square,
      );
      setStatus("Download started.");
    } catch (error) {
      console.error(error);
      setStatus("Could not export.");
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      void dataUrlFromClipboard(event).then((dataUrl) => {
        if (!dataUrl) {
          return;
        }
        event.preventDefault();
        const { side, col } = photoTarget;
        setDraft((current) =>
          patchLineupCompareSlot(
            current,
            side,
            col,
            setLineupComparePhoto(
              current.sides[side]!.slots[col]!,
              dataUrl,
            ),
          ),
        );
      });
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [photoTarget]);

  const usedLabels = Object.fromEntries(
    (draft.sides[pickerSide]?.slots ?? [])
      .filter((slot) => slot.playerId)
      .map((slot) => [
        slot.playerId!,
        slot.lastName || slot.firstName || "Used",
      ]),
  );
  const currentSlot = draft.sides[pickerSide]?.slots[pickerCol];

  return (
    <div className="sc-composer">
      <ComposerToolbar
        title="Lineup compare"
        identity={
          <>
            <label className="sc-field sc-field--wide">
              Title
              <textarea
                value={draft.title}
                maxLength={LC_TITLE_MAX}
                rows={2}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
              />
            </label>
            <label className="sc-field">
              Accent
              <input
                value={draft.accent}
                maxLength={LC_ACCENT_MAX}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    accent: event.target.value,
                  }))
                }
              />
            </label>
          </>
        }
        data={
          <>
            <label className="sc-field">
              Team A
              <select
                value={draft.sides[0]!.teamId ?? ""}
                aria-label="Team A"
                onChange={(event) => {
                  push(draft);
                  setDraft((current) =>
                    setLineupCompareSideTeam(
                      current,
                      0,
                      event.target.value || null,
                    ),
                  );
                }}
              >
                {LINEUP_COMPARE_TEAM_OPTIONS.map((option) => (
                  <option key={`a-${option.value || "none"}`} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="sc-field">
              Team B
              <select
                value={draft.sides[1]!.teamId ?? ""}
                aria-label="Team B"
                onChange={(event) => {
                  push(draft);
                  setDraft((current) =>
                    setLineupCompareSideTeam(
                      current,
                      1,
                      event.target.value || null,
                    ),
                  );
                }}
              >
                {LINEUP_COMPARE_TEAM_OPTIONS.map((option) => (
                  <option key={`b-${option.value || "none"}`} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="sc-field">
              Season
              <select
                value={draft.season}
                aria-label="Season"
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    season: parseEveryTeamSeason(event.target.value),
                  }))
                }
              >
                {everyTeamSeasons().map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <ComposerStatsSampleToggle
              sample={statsSample}
              onChange={setStatsSample}
            />
            <button
              type="button"
              className="sc-chip"
              disabled={filling}
              onClick={() => fillSide(0)}
            >
              {filling ? "Loading…" : "Fill A starters"}
            </button>
            <button
              type="button"
              className="sc-chip"
              disabled={filling}
              onClick={() => fillSide(1)}
            >
              {filling ? "Loading…" : "Fill B starters"}
            </button>
            <ComposerLookToggle look={look} onChange={setLook} />
            <BaMarkToggle
              on={draft.showBa !== false}
              onChange={(showBa) =>
                setDraft((current) => ({ ...current, showBa }))
              }
            />
          </>
        }
        board={
          <>
            <ComposerHudSelect
              label="Players per row"
              ariaLabel="Players per row"
              value={String(
                lineupCompareSlotCount(draft),
              ) as (typeof LC_SLOT_OPTIONS)[number]}
              options={LC_SLOT_OPTIONS.map((value) => ({
                value,
                label: value,
              }))}
              onChange={(value) => {
                push(draft);
                setDraft((current) =>
                  setLineupCompareSlotCount(current, Number(value)),
                );
              }}
            />
            <PurpleFlairToggle on={purpleFlair} onChange={setPurpleFlair} />
            <PhotoGradeToggle
              on={photoGrade}
              onChange={setPhotoGrade}
              intensity={gradeIntensity}
              onIntensityChange={setGradeIntensity}
            />
            <label className="sc-field">
              <span className="sc-toolbar__eyebrow">Story crop</span>
              <button
                type="button"
                className={storyCrop ? "sc-chip is-on" : "sc-chip"}
                aria-pressed={storyCrop}
                onClick={() => setStoryCrop((on) => !on)}
              >
                {storyCrop ? "On" : "Off"}
              </button>
            </label>
          </>
        }
        persist={
          <ComposerSaves
            storageKey={LINEUP_COMPARE_SAVES_KEY}
            board={draft}
            onLoad={(next) => setDraft(normalizeLineupCompareDraft(next))}
          />
        }
        actions={
          <>
            <button
              type="button"
              className="sc-chip"
              disabled={!canUndo}
              onClick={() => {
                const prev = undo(draft);
                if (prev) setDraft(prev);
              }}
            >
              Undo
            </button>
            <button
              type="button"
              className="sc-chip"
              disabled={!canRedo}
              onClick={() => {
                const next = redo(draft);
                if (next) setDraft(next);
              }}
            >
              Redo
            </button>
            <button
              type="button"
              className="sc-chip"
              onClick={() =>
                copyGraphicCaption(
                  graphicCaption(
                    draft.title.replace(/\n/g, " "),
                    lineupCompareCaption(draft).slice(1),
                  ),
                ).then(() => setStatus("Caption copied."))
              }
            >
              Copy caption
            </button>
            <button
              type="button"
              className="sc-chip"
              onClick={() => {
                push(draft);
                setDraft(
                  keepComposerPhotos(
                    defaultLineupCompareDraft(draft.season),
                    draft,
                  ) as LineupCompareDraft,
                );
                setStatus("Reset — photos kept.");
              }}
            >
              Reset keep photos
            </button>
            <button
              type="button"
              className="sc-chip"
              onClick={() => {
                if (!confirmBlankPost()) return;
                push(draft);
                setDraft(defaultLineupCompareDraft(everyTeamCurrentSeason()));
                setStatus("Blank post.");
              }}
            >
              Blank post
            </button>
            <button
              type="button"
              className="sc-btn sc-btn--ghost sc-btn--pack"
              disabled={exporting}
              onClick={() => {
                void (async () => {
                  setExporting(true);
                  try {
                    const filename = filenameFor();
                    await downloadExportPack(
                      () => renderLineupCompareCanvas(renderInput(), 2),
                      filename,
                      [
                        {
                          filename: storyFilename(filename),
                          render: () =>
                            renderLineupCompareCanvas(
                              { ...renderInput(), story: true },
                              2,
                            ),
                        },
                        {
                          filename: squareFilename(filename),
                          render: () =>
                            renderLineupCompareCanvas(
                              { ...renderInput(), square: true },
                              2,
                            ),
                        },
                      ],
                      { letterbox: false, squareLetterbox: false },
                    );
                    setStatus("Pack download started (4:5 + 9:16 + 1:1).");
                  } catch (error) {
                    console.error(error);
                    setStatus("Could not export pack.");
                  } finally {
                    setExporting(false);
                  }
                })();
              }}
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
          {status ? <p className="sc-status">{status}</p> : null}
          <div className="sc-board-wrap">
            <ComposerBoard
              height={storyCrop ? STORY_DESIGN_HEIGHT : GRAPHIC_HEIGHT}
            >
              <LineupCompareGraphic
                ref={boardRef}
                draft={draft}
                look={look}
                purpleFlair={purpleFlair}
                photoGrade={photoGrade}
                exporting={exporting}
                story={storyCrop}
                onBrandChange={(brand) =>
                  setDraft((current) => ({ ...current, brand }))
                }
                onTitleChange={(title) =>
                  setDraft((current) => ({ ...current, title }))
                }
                onSideChange={(side, patch) =>
                  setDraft((current) =>
                    patchLineupCompareSide(current, side, patch),
                  )
                }
                onSlotChange={(side, col, patch) =>
                  setDraft((current) =>
                    patchLineupCompareSlot(current, side, col, patch),
                  )
                }
                onPan={(side, col, pan) =>
                  setDraft((current) =>
                    patchLineupCompareSlot(current, side, col, { pan }),
                  )
                }
                onUpload={(side, col, dataUrl) =>
                  setDraft((current) =>
                    patchLineupCompareSlot(
                      current,
                      side,
                      col,
                      setLineupComparePhoto(
                        current.sides[side]!.slots[col]!,
                        dataUrl,
                      ),
                    ),
                  )
                }
                onPick={(side, col) => {
                  setPickerSide(side);
                  setPickerCol(col);
                  setPhotoTarget({ side, col });
                  setPickerOpen(true);
                }}
                onActivate={(side, col) => setPhotoTarget({ side, col })}
                onSwap={(from, to) => {
                  push(draft);
                  setDraft((current) => swapLineupCompareSlots(current, from, to));
                }}
              />
            </ComposerBoard>
            <StoryCropGuide on={storyCrop} />
          </div>
        </div>
      </main>
      {pickerOpen ? (
        <PlayerPicker
          heading={`Pick person · side ${pickerSide + 1} slot ${pickerCol + 1}`}
          hint="Players and head coaches. Upload or paste a custom photo anytime."
          includeCoaches
          currentId={currentSlot?.playerId}
          usedLabels={usedLabels}
          onPick={(playerId) => {
            const slot = draft.sides[pickerSide]?.slots[pickerCol];
            if (slot && hasCustomLineupComparePhoto(slot)) {
              const player = getPlayer(playerId);
              setKeepPrompt({
                side: pickerSide,
                col: pickerCol,
                playerId,
                playerName: player?.name ?? "this player",
              });
              return;
            }
            commitPick(pickerSide, pickerCol, playerId, false);
          }}
          onClear={() => {
            push(draft);
            setDraft((current) =>
              patchLineupCompareSlot(
                current,
                pickerSide,
                pickerCol,
                emptyLineupCompareSlot(),
              ),
            );
            setPickerOpen(false);
          }}
          onClose={closePicker}
        />
      ) : null}
      {keepPrompt ? (
        <KeepCustomPhotoDialog
          playerName={keepPrompt.playerName}
          onKeep={() =>
            commitPick(keepPrompt.side, keepPrompt.col, keepPrompt.playerId, true)
          }
          onReplace={() =>
            commitPick(
              keepPrompt.side,
              keepPrompt.col,
              keepPrompt.playerId,
              false,
            )
          }
          onClose={() => setKeepPrompt(null)}
        />
      ) : null}
    </div>
  );
}
