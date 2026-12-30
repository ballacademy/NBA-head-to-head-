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
  SIXTH_MAN_ODDS_LOOK_KEY,
  useComposerLook,
  usePurpleFlair,
} from "../instagramComposer/composerLook";
import { keepComposerPhotos } from "../instagramComposer/composerPhotos";
import { exportFilenameFromTitle } from "../instagramComposer/composerPresets";
import { copyGraphicCaption, graphicCaption } from "../instagramComposer/graphicCaption";
import { downloadExportPack, squareFilename, storyFilename } from "../instagramComposer/exportPack";
import { usePhotoGrade } from "../instagramComposer/photoGrade";
import { ComposerStatsSampleToggle } from "../instagramComposer/ComposerStatsSampleToggle";
import { useComposerStatsSample } from "../instagramComposer/composerStatsSample";
import { useComposerUndo } from "../instagramComposer/useComposerUndo";
import { hydrateJsonStorage, readJson, writeJson } from "../lib/browserStorage";
import { dataUrlFromClipboard } from "../playerOfTheDayComposer/PhotoFrame";
import { GRAPHIC_HEIGHT, STORY_DESIGN_HEIGHT } from "../standingsComposer/rankingState";
import { PlayerPicker } from "../tierListComposer/PlayerPicker";
import { getPlayer } from "../tierListComposer/nbaActivePlayers";
import {
  everyTeamCurrentSeason,
  everyTeamSeasons,
  loadEveryTeamRosters,
  parseEveryTeamSeason,
} from "../everyTeamComposer/historicalRosters";
import { SixthManOddsGraphic } from "./SixthManOddsGraphic";
import { exportSixthManOddsPng } from "./exportSixthManOddsPng";
import { renderSixthManOddsCanvas } from "./renderSixthManOddsCanvas";
import {
  applySixthManFill,
  applySixthManPlayer,
  defaultSixthManOddsDraft,
  hasCustomSixthManPhoto,
  isSixthManOddsDraft,
  listSixthManLeaders,
  normalizeSixthManOddsDraft,
  parseSixthManRowCount,
  patchSixthManRow,
  resizeSixthManRows,
  setSixthManPhoto,
  SIXTH_MAN_ODDS_SAVES_KEY,
  SIXTH_MAN_ODDS_STORAGE_KEY,
  SMO_KICKER_MAX,
  SMO_ROW_DEFAULT,
  SMO_SUB_MAX,
  SMO_TITLE_MAX,
  sixthManCaption,
  type SixthManOddsDraft,
  type SixthManOddsRow,
} from "./sixthManOddsState";
import "@fontsource/archivo/latin-800.css";
import "@fontsource/montserrat/latin-900.css";
import "./sixthManOddsComposer.css";

const LOOK_KEY = SIXTH_MAN_ODDS_LOOK_KEY;

const ROW_OPTIONS = ["3", "4", "5", "6", "7", "8", "9", "10"] as const;

const loadDraft = (): SixthManOddsDraft => {
  const stored = readJson<Partial<SixthManOddsDraft>>(SIXTH_MAN_ODDS_STORAGE_KEY);
  if (isSixthManOddsDraft(stored)) {
    return normalizeSixthManOddsDraft(stored);
  }
  return defaultSixthManOddsDraft(everyTeamCurrentSeason());
};

export function SixthManOddsComposerApp() {
  const boardRef = useRef<HTMLElement | null>(null);
  const [draft, setDraft] = useState<SixthManOddsDraft>(() =>
    defaultSixthManOddsDraft(everyTeamCurrentSeason()),
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerIndex, setPickerIndex] = useState(0);
  const [photoTarget, setPhotoTarget] = useState(0);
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
    index: number;
    playerId: string;
    playerName: string;
  } | null>(null);
  const { push, undo, redo, canUndo, canRedo } =
    useComposerUndo<SixthManOddsDraft>();

  useEffect(() => {
    document.title = "6MOY Odds";
    void hydrateJsonStorage().then(() => {
      setDraft(loadDraft());
      setHydrated(true);
    });
    void loadEveryTeamRosters().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (hydrated) {
      writeJson(SIXTH_MAN_ODDS_STORAGE_KEY, draft);
    }
  }, [draft, hydrated]);

  const closePicker = useCallback(() => setPickerOpen(false), []);

  const commitPick = (index: number, playerId: string, keepPhoto: boolean) => {
    const player = getPlayer(playerId);
    if (!player) {
      return;
    }
    rememberComposerPlayer(playerId);
    push(draft);
    setDraft((current) => ({
      ...current,
      rows: patchSixthManRow(
        current.rows,
        index,
        applySixthManPlayer(
          current.rows[index]!,
          player,
          keepPhoto,
          current.season,
          statsSample,
        ),
      ),
    }));
    setKeepPrompt(null);
    setPickerOpen(false);
  };

  const fillBoard = () => {
    setFilling(true);
    void loadEveryTeamRosters()
      .then(() => {
        const fills = listSixthManLeaders(
          draft.season || everyTeamCurrentSeason(),
          statsSample,
          draft.rows.length,
        );
        setDraft((current) =>
          applySixthManFill(
            current,
            fills,
            current.rows.some(hasCustomSixthManPhoto),
          ),
        );
        setStatus(
          fills.length
            ? `Filled ${fills.length} bench sixth-man lines. Type the Kalshi odds.`
            : "No qualifying bench sixth men — nothing invented.",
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
    exportFilenameFromTitle(draft.title, "6moy-odds", draft.season);

  const handleExport = async (story = false, square = false) => {
    const node = boardRef.current;
    if (!node) {
      setStatus("Graphic is not ready to export.");
      return;
    }
    setExporting(true);
    try {
      await exportSixthManOddsPng(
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
        setDraft((current) => ({
          ...current,
          rows: patchSixthManRow(
            current.rows,
            photoTarget,
            setSixthManPhoto(current.rows[photoTarget] ?? current.rows[0]!, dataUrl),
          ),
        }));
      });
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [photoTarget]);

  const usedLabels = Object.fromEntries(
    draft.rows
      .filter((row) => row.playerId)
      .map((row) => [row.playerId!, row.lastName || row.firstName || "Used"]),
  );
  const currentRow = draft.rows[pickerIndex];

  return (
    <div className="sc-composer">
      <ComposerToolbar
        title="6MOY Odds"
        identity={
          <>
            <label className="sc-field">
              Kicker
              <input
                value={draft.kicker}
                maxLength={SMO_KICKER_MAX}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    kicker: event.target.value,
                  }))
                }
              />
            </label>
            <label className="sc-field sc-field--wide">
              Title
              <input
                value={draft.title}
                maxLength={SMO_TITLE_MAX}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
              />
            </label>
            <label className="sc-field sc-field--wide">
              Subtitle
              <input
                value={draft.subtitle}
                maxLength={SMO_SUB_MAX}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    subtitle: event.target.value,
                  }))
                }
              />
            </label>
          </>
        }
        data={
          <>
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
              onClick={() => fillBoard()}
            >
              {filling ? "Loading…" : "Fill"}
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
              label="Rows"
              ariaLabel="Row count"
              value={String(
                parseSixthManRowCount(draft.rows.length, SMO_ROW_DEFAULT),
              ) as (typeof ROW_OPTIONS)[number]}
              options={ROW_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) =>
                setDraft((current) => ({
                  ...current,
                  rows: resizeSixthManRows(current.rows, Number(value)),
                }))
              }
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
            storageKey={SIXTH_MAN_ODDS_SAVES_KEY}
            board={draft}
            onLoad={(next) => setDraft(normalizeSixthManOddsDraft(next))}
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
                  graphicCaption(draft.title, sixthManCaption(draft).slice(1)),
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
                    defaultSixthManOddsDraft(draft.season),
                    draft,
                  ),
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
                setDraft(defaultSixthManOddsDraft(everyTeamCurrentSeason()));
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
                      () => renderSixthManOddsCanvas(renderInput(), 2),
                      filename,
                      [
                        {
                          filename: storyFilename(filename),
                          render: () =>
                            renderSixthManOddsCanvas(
                              { ...renderInput(), story: true },
                              2,
                            ),
                        },
                        {
                          filename: squareFilename(filename),
                          render: () =>
                            renderSixthManOddsCanvas(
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
            <ComposerBoard height={storyCrop ? STORY_DESIGN_HEIGHT : GRAPHIC_HEIGHT}>
              <SixthManOddsGraphic
                ref={boardRef}
                draft={draft}
                look={look}
                purpleFlair={purpleFlair}
                photoGrade={photoGrade}
                exporting={exporting}
                story={storyCrop}
                onKickerChange={(kicker) =>
                  setDraft((current) => ({ ...current, kicker }))
                }
                onTitleChange={(title) =>
                  setDraft((current) => ({ ...current, title }))
                }
                onSubtitleChange={(subtitle) =>
                  setDraft((current) => ({ ...current, subtitle }))
                }
                onRowChange={(index, patch: Partial<SixthManOddsRow>) =>
                  setDraft((current) => ({
                    ...current,
                    rows: patchSixthManRow(current.rows, index, patch),
                  }))
                }
                onPan={(index, pan) =>
                  setDraft((current) => ({
                    ...current,
                    rows: patchSixthManRow(current.rows, index, { pan }),
                  }))
                }
                onUpload={(index, dataUrl) =>
                  setDraft((current) => ({
                    ...current,
                    rows: patchSixthManRow(
                      current.rows,
                      index,
                      setSixthManPhoto(current.rows[index]!, dataUrl),
                    ),
                  }))
                }
                onPick={(index) => {
                  setPickerIndex(index);
                  setPhotoTarget(index);
                  setPickerOpen(true);
                }}
                onActivate={(index) => setPhotoTarget(index)}
              />
            </ComposerBoard>
            <StoryCropGuide on={storyCrop} />
          </div>
        </div>
      </main>
      {pickerOpen ? (
        <PlayerPicker
          heading="Pick 6MOY player"
          hint="Search a player. Blank person to upload a photo and type a name."
          currentId={currentRow?.playerId ?? null}
          usedLabels={usedLabels}
          includeCoaches={false}
          onClose={closePicker}
          onClear={() => {
            setDraft((current) => {
              const row = current.rows[pickerIndex];
              if (!row) {
                return current;
              }
              const keep = hasCustomSixthManPhoto(row);
              return {
                ...current,
                rows: patchSixthManRow(current.rows, pickerIndex, {
                  playerId: null,
                  teamId: keep ? row.teamId : null,
                  firstName: "",
                  lastName: "",
                  statLine: "",
                  photoSrc: keep ? row.photoSrc : null,
                  customPhoto: keep,
                  pan: keep ? row.pan : row.pan,
                }),
              };
            });
            closePicker();
          }}
          onPick={(playerId) => {
            const row = draft.rows[pickerIndex];
            if (row && hasCustomSixthManPhoto(row)) {
              const player = getPlayer(playerId);
              setKeepPrompt({
                index: pickerIndex,
                playerId,
                playerName: player?.name || "this player",
              });
              setPickerOpen(false);
              return;
            }
            commitPick(pickerIndex, playerId, false);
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
