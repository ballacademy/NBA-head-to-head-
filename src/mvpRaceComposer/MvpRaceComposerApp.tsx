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
  MVP_RACE_LOOK_KEY,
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
import { useComposerUndo } from "../instagramComposer/useComposerUndo";
import { hydrateJsonStorage, readJson, writeJson } from "../lib/browserStorage";
import { dataUrlFromClipboard } from "../playerOfTheDayComposer/PhotoFrame";
import {
  GRAPHIC_HEIGHT,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";
import { PlayerPicker } from "../tierListComposer/PlayerPicker";
import { getPlayer } from "../tierListComposer/nbaActivePlayers";
import {
  everyTeamCurrentSeason,
  everyTeamSeasons,
  loadEveryTeamRosters,
  parseEveryTeamSeason,
} from "../everyTeamComposer/historicalRosters";
import { MvpRaceGraphic } from "./MvpRaceGraphic";
import { exportMvpRacePng } from "./exportMvpRacePng";
import { renderMvpRaceCanvas } from "./renderMvpRaceCanvas";
import { fetchAllStandingRecords } from "../standingsComposer/nbaStandings";
import type { StandingRecord } from "../standingsComposer/rankingState";
import {
  applyMvpRacePlayerToDraft,
  defaultMvpRaceDraft,
  fillMvpRaceBlankRecords,
  hasCustomMvpRacePhoto,
  isMvpRaceDraft,
  MR_ACCENT_MAX,
  MR_DATE_MAX,
  MR_KICKER_MAX,
  MR_ROW_DEFAULT,
  MR_TITLE_MAX,
  MVP_RACE_SAVES_KEY,
  MVP_RACE_STORAGE_KEY,
  MVP_RACE_TEAM_OPTIONS,
  mvpRaceCaption,
  normalizeMvpRaceDraft,
  parseMvpRaceRowCount,
  patchMvpRaceRow,
  resizeMvpRaceRows,
  setMvpRacePhoto,
  setMvpRaceRowTeam,
  type MvpRaceDraft,
} from "./mvpRaceState";
import "@fontsource/montserrat/latin-900.css";
import "./mvpRaceComposer.css";

const LOOK_KEY = MVP_RACE_LOOK_KEY;
const ROW_OPTIONS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
] as const;

const loadDraft = (): MvpRaceDraft => {
  const stored = readJson<Partial<MvpRaceDraft>>(MVP_RACE_STORAGE_KEY);
  if (isMvpRaceDraft(stored)) {
    return normalizeMvpRaceDraft(stored);
  }
  return defaultMvpRaceDraft(everyTeamCurrentSeason());
};

export function MvpRaceComposerApp() {
  const boardRef = useRef<HTMLElement | null>(null);
  const [draft, setDraft] = useState<MvpRaceDraft>(() =>
    defaultMvpRaceDraft(everyTeamCurrentSeason()),
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerIndex, setPickerIndex] = useState(0);
  const [photoTarget, setPhotoTarget] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [look, setLook] = useComposerLook(LOOK_KEY);
  const [purpleFlair, setPurpleFlair] = usePurpleFlair();
  const [photoGrade, setPhotoGrade, gradeIntensity, setGradeIntensity] =
    usePhotoGrade();
  const [storyCrop, setStoryCrop] = useState(false);
  const [keepPrompt, setKeepPrompt] = useState<{
    index: number;
    playerId: string;
    playerName: string;
  } | null>(null);
  const { push, undo, redo, canUndo, canRedo } =
    useComposerUndo<MvpRaceDraft>();
  const recordsRef = useRef<Record<string, StandingRecord>>({});

  useEffect(() => {
    document.title = "MVP race";
    void hydrateJsonStorage().then(() => {
      setDraft(loadDraft());
      setHydrated(true);
    });
    void loadEveryTeamRosters().catch(() => undefined);
    void fetchAllStandingRecords().then((records) => {
      recordsRef.current = records;
      setDraft((current) => fillMvpRaceBlankRecords(current, records));
    });
  }, []);

  useEffect(() => {
    if (hydrated) {
      writeJson(MVP_RACE_STORAGE_KEY, draft);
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
    setDraft((current) =>
      applyMvpRacePlayerToDraft(
        current,
        index,
        player,
        keepPhoto,
        recordsRef.current,
      ),
    );
    setKeepPrompt(null);
    setPickerOpen(false);
  };

  const renderInput = () => ({ ...draft, look, purpleFlair, photoGrade });
  const filenameFor = () =>
    exportFilenameFromTitle(draft.title, "mvp-race", draft.season);

  const handleExport = async (story = false, square = false) => {
    const node = boardRef.current;
    if (!node) {
      setStatus("Graphic is not ready to export.");
      return;
    }
    setExporting(true);
    try {
      await exportMvpRacePng(node, filenameFor(), renderInput(), story, square);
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
          rows: patchMvpRaceRow(
            current.rows,
            photoTarget,
            setMvpRacePhoto(
              current.rows[photoTarget] ?? current.rows[0]!,
              dataUrl,
            ),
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
  const activeRow = draft.rows[photoTarget] ?? currentRow;

  return (
    <div className="sc-composer">
      <ComposerToolbar
        title="MVP race"
        identity={
          <>
            <label className="sc-field">
              Kicker
              <input
                value={draft.kicker}
                maxLength={MR_KICKER_MAX}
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
                maxLength={MR_TITLE_MAX}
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
                maxLength={MR_ACCENT_MAX}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    accent: event.target.value,
                  }))
                }
              />
            </label>
            <label className="sc-field">
              Date
              <input
                value={draft.date}
                maxLength={MR_DATE_MAX}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    date: event.target.value,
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
            <label className="sc-field">
              Team
              <select
                value={activeRow?.teamId ?? ""}
                aria-label="Row team"
                onChange={(event) => {
                  push(draft);
                  setDraft((current) =>
                    setMvpRaceRowTeam(
                      current,
                      photoTarget,
                      event.target.value || null,
                      recordsRef.current,
                    ),
                  );
                }}
              >
                {MVP_RACE_TEAM_OPTIONS.map((option) => (
                  <option
                    key={`mr-team-${option.value || "none"}`}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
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
                parseMvpRaceRowCount(draft.rows.length, MR_ROW_DEFAULT),
              ) as (typeof ROW_OPTIONS)[number]}
              options={ROW_OPTIONS.map((value) => ({ value, label: value }))}
              onChange={(value) => {
                push(draft);
                setDraft((current) => ({
                  ...current,
                  rows: resizeMvpRaceRows(current.rows, Number(value)),
                }));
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
            storageKey={MVP_RACE_SAVES_KEY}
            board={draft}
            onLoad={(next) => setDraft(normalizeMvpRaceDraft(next))}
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
                    mvpRaceCaption(draft).slice(1),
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
                    defaultMvpRaceDraft(draft.season),
                    draft,
                  ) as MvpRaceDraft,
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
                setDraft(defaultMvpRaceDraft(everyTeamCurrentSeason()));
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
                      () => renderMvpRaceCanvas(renderInput(), 2),
                      filename,
                      [
                        {
                          filename: storyFilename(filename),
                          render: () =>
                            renderMvpRaceCanvas(
                              { ...renderInput(), story: true },
                              2,
                            ),
                        },
                        {
                          filename: squareFilename(filename),
                          render: () =>
                            renderMvpRaceCanvas(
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
        <div
          className={storyCrop ? "sc-stage__frame is-story" : "sc-stage__frame"}
        >
          {status ? <p className="sc-status">{status}</p> : null}
          <div className="sc-board-wrap">
            <ComposerBoard
              height={storyCrop ? STORY_DESIGN_HEIGHT : GRAPHIC_HEIGHT}
            >
              <MvpRaceGraphic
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
                onDateChange={(date) =>
                  setDraft((current) => ({ ...current, date }))
                }
                onRowChange={(index, patch) =>
                  setDraft((current) => ({
                    ...current,
                    rows: patchMvpRaceRow(current.rows, index, patch),
                  }))
                }
                onPan={(index, pan) =>
                  setDraft((current) => ({
                    ...current,
                    rows: patchMvpRaceRow(current.rows, index, { pan }),
                  }))
                }
                onUpload={(index, dataUrl) =>
                  setDraft((current) => ({
                    ...current,
                    rows: patchMvpRaceRow(
                      current.rows,
                      index,
                      setMvpRacePhoto(current.rows[index]!, dataUrl),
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
          heading={`Pick person · rank ${pickerIndex + 1}`}
          hint="Players and head coaches. Upload or paste a custom photo anytime."
          includeCoaches
          currentId={currentRow?.playerId}
          usedLabels={usedLabels}
          onClose={closePicker}
          onClear={() => {
            push(draft);
            setDraft((current) => {
              const row = current.rows[pickerIndex];
              if (!row) {
                return current;
              }
              const keep = hasCustomMvpRacePhoto(row);
              return {
                ...current,
                rows: patchMvpRaceRow(current.rows, pickerIndex, {
                  playerId: null,
                  teamId: keep ? row.teamId : null,
                  firstName: "",
                  lastName: "",
                  ppg: "",
                  apg: "",
                  rpg: "",
                  record: keep ? row.record : "",
                  photoSrc: keep ? row.photoSrc : null,
                  customPhoto: keep,
                }),
              };
            });
            closePicker();
          }}
          onPick={(playerId) => {
            const row = draft.rows[pickerIndex];
            if (row && hasCustomMvpRacePhoto(row)) {
              const player = getPlayer(playerId);
              setKeepPrompt({
                index: pickerIndex,
                playerId,
                playerName: player?.name ?? "this player",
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
