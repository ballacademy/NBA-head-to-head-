import {
  forwardRef,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  composerFlairClass,
  composerLookClass,
  type ComposerLook,
} from "../instagramComposer/composerLook";
import { ComposerTitleField } from "../instagramComposer/ComposerTitleField";
import {
  formatComposerPersonName,
  useComposerNameStyle,
} from "../instagramComposer/composerNameStyle";
import {
  composerSlotClass,
  useComposerSlotSwap,
} from "../instagramComposer/composerSlotSwap";
import { splitBalancedTitle } from "../instagramComposer/titleLayout";
import { composerGradeClass } from "../instagramComposer/photoGrade";
import { PhotoFrame } from "../playerOfTheDayComposer/PhotoFrame";
import { getTeamColors } from "../lib/teamColors";
import { getTeam } from "../standingsComposer/teams";
import { TeamLogo } from "../standingsComposer/TeamLogo";
import { getPlayer } from "../tierListComposer/nbaActivePlayers";
import type { PhotoPan } from "../playerOfTheDayComposer/playerOfTheDayState";
import {
  GRID_GAP,
  gridBoardHeight,
  gridCellRect,
  gridHeaderStack,
  gridInnerRect,
  gridPlacements,
  GRAPHIC_WIDTH,
} from "./gridLayout";
import {
  emptyGridCell,
  GRID_BRAND_DEFAULT,
  GRID_BRAND_MAX,
  GRID_KICKER_MAX,
  GRID_LINE_LEN,
  GRID_LINE_MAX,
  GRID_NAME_MAX,
  GRID_STAT_LABEL,
  GRID_STAT_MAX,
  GRID_TITLE_MAX,
  type GridCell,
  type GridDraft,
} from "./gridState";

interface GridGraphicProps {
  draft: GridDraft;
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  exporting?: boolean;
  story?: boolean;
  square?: boolean;
  onTitleChange: (value: string) => void;
  onBrandChange: (value: string) => void;
  onKickerChange: (value: string) => void;
  onPan: (index: number, pan: PhotoPan) => void;
  onUpload: (index: number, dataUrl: string) => void;
  onPick: (index: number) => void;
  onSwap: (from: number, to: number) => void;
  onActivate?: (index: number) => void;
  onCellPatch: (index: number, patch: Partial<GridCell>) => void;
}

const u = (value: number) => `calc(${value} * var(--u))`;

const boxStyle = (rect: { x: number; y: number; w: number; h: number }) =>
  ({
    left: u(rect.x),
    top: u(rect.y),
    width: u(rect.w),
    height: u(rect.h),
  }) as CSSProperties;

const cellName = (cell: GridCell, style: "full" | "last" | "initial") => {
  if (cell.nameLabel.trim()) {
    return cell.nameLabel;
  }
  const player = getPlayer(cell.playerId);
  return player ? formatComposerPersonName(player.name, style) : "";
};

export const GridGraphic = forwardRef<HTMLElement, GridGraphicProps>(
  function GridGraphic(
    {
      draft,
      look = "white",
      purpleFlair = false,
      photoGrade = false,
      exporting = false,
      story = false,
      square = false,
      onTitleChange,
      onBrandChange,
      onKickerChange,
      onPan,
      onUpload,
      onPick,
      onSwap,
      onActivate,
      onCellPatch,
    },
    ref,
  ) {
    const localRef = useRef<HTMLElement | null>(null);
    const [unit, setUnit] = useState(1);
    const [nameStyle] = useComposerNameStyle();
    const slotSwap = useComposerSlotSwap({
      enabled: !exporting,
      onSwap,
    });
    const height = gridBoardHeight(story, square);
    const stack = gridHeaderStack(draft);
    const inner = gridInnerRect(draft, story, square);
    const placements = gridPlacements(draft);
    const titleLines = splitBalancedTitle(draft.title || "TITLE");

    const setRefs = (node: HTMLElement | null) => {
      localRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };

    useLayoutEffect(() => {
      const node = localRef.current;
      if (!node) {
        return;
      }
      const sync = () => {
        const next = node.clientWidth / GRAPHIC_WIDTH;
        if (next > 0) {
          setUnit(next);
        }
      };
      sync();
      const observer = new ResizeObserver(sync);
      observer.observe(node);
      return () => observer.disconnect();
    }, [height]);

    return (
      <article
        ref={setRefs}
        className={[
          "gp-board",
          composerLookClass(look),
          composerFlairClass(purpleFlair),
          composerGradeClass(photoGrade),
          draft.showTitle ? "" : "is-no-title",
          exporting ? "is-exporting" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={
          {
            ["--u" as string]: `${unit}px`,
            ["--board-h" as string]: String(height),
          } as CSSProperties
        }
      >
        {stack.brand ? (
          <input
            className="gp-brand"
            value={draft.brand}
            maxLength={GRID_BRAND_MAX}
            spellCheck={false}
            aria-label="Brand watermark"
            placeholder={GRID_BRAND_DEFAULT}
            style={boxStyle(stack.brand)}
            onChange={(event) => onBrandChange(event.target.value)}
          />
        ) : null}
        {stack.kicker ? (
          <input
            className="gp-kicker"
            value={draft.kicker}
            maxLength={GRID_KICKER_MAX}
            spellCheck={false}
            aria-label="Kicker"
            placeholder="KICKER"
            style={boxStyle(stack.kicker)}
            onChange={(event) => onKickerChange(event.target.value)}
          />
        ) : null}
        {stack.title ? (
          <header className="gp-title-plate" style={boxStyle(stack.title)}>
            <ComposerTitleField
              value={draft.title}
              lines={titleLines}
              ariaLabel="Graphic title"
              inputClassName="gp-title-input"
              lineClassName="gp-title-line"
              onChange={onTitleChange}
              maxLength={GRID_TITLE_MAX}
            />
          </header>
        ) : null}
        <div
          className="gp-grid"
          style={{
            left: u(inner.x),
            top: u(inner.y),
            width: u(inner.w),
            height: u(inner.h),
            gap: u(GRID_GAP),
          }}
        >
          {placements.map((place) => {
            const cell = draft.cells[place.index] ?? emptyGridCell();
            const player = getPlayer(cell.playerId);
            const team = player ? getTeam(player.team) : null;
            const teamColor =
              draft.showTeamColor && team
                ? getTeamColors(player!.team).primary
                : "";
            const showLogo = Boolean(draft.showLogos && team);
            const rect = gridCellRect(draft, place, story, square);
            const name = cellName(cell, nameStyle);
            const showName = draft.showNames && (Boolean(name.trim()) || !exporting);
            const showLines = draft.showNames && (cell.lines.length > 0 || !exporting);
            return (
              <section
                key={`gp-cell-${place.index}`}
                className={[
                  "gp-cell",
                  composerSlotClass(
                    place.index,
                    slotSwap.draggingFrom,
                    slotSwap.dropIndex,
                  ),
                  cell.playerId ? "" : "is-empty",
                ]
                  .filter(Boolean)
                  .join(" ")}
                data-composer-slot={place.index}
                aria-label={`Photo ${place.index + 1}`}
                style={{
                  ...boxStyle({
                    x: rect.x - inner.x,
                    y: rect.y - inner.y,
                    w: rect.w,
                    h: rect.h,
                  }),
                  ["--team-color" as string]: teamColor || "#d4af37",
                }}
                onPointerDown={(event: ReactPointerEvent) => {
                  onActivate?.(place.index);
                  slotSwap.startDrag(place.index, event);
                }}
              >
                <PhotoFrame
                  src={cell.photoSrc}
                  label={name || `Pick photo ${place.index + 1}`}
                  pan={cell.pan}
                  custom={cell.customPhoto}
                  empty={!cell.photoSrc}
                  vignette
                  slotSwapEnabled={!exporting}
                  onActivate={() => onActivate?.(place.index)}
                  onPan={(pan) => onPan(place.index, pan)}
                  onUpload={(dataUrl) => onUpload(place.index, dataUrl)}
                  onPick={() => onPick(place.index)}
                />
                {draft.showRanks ? (
                  <label className="gp-cell__rank">
                    <input
                      value={cell.rankLabel || String(place.index + 1)}
                      maxLength={8}
                      aria-label={`Rank ${place.index + 1}`}
                      onPointerDown={(event) => event.stopPropagation()}
                      onChange={(event) =>
                        onCellPatch(place.index, {
                          rankLabel: event.target.value.slice(0, 8),
                        })
                      }
                    />
                  </label>
                ) : null}
                {showName || showLines ? (
                  <div
                    className={[
                      "gp-cell__caption",
                      draft.showStats && (cell.statValue || cell.playerId)
                        ? "has-stat"
                        : "",
                      teamColor ? "has-team-color" : "",
                      showLogo ? "has-logo" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {teamColor ? (
                      <span className="gp-cell__accent" aria-hidden="true" />
                    ) : null}
                    {showLogo && team ? (
                      <div className="gp-cell__logo" aria-hidden="true">
                        <TeamLogo src={team.logoSrc} label={team.name} shadow={0} />
                      </div>
                    ) : null}
                    <div className="gp-cell__copy">
                      {showName ? (
                        <input
                          className="gp-cell__name"
                          value={name}
                          maxLength={GRID_NAME_MAX}
                          placeholder="NAME"
                          spellCheck={false}
                          aria-label={`Name ${place.index + 1}`}
                          onPointerDown={(event) => event.stopPropagation()}
                          onChange={(event) =>
                            onCellPatch(place.index, {
                              nameLabel: event.target.value.slice(
                                0,
                                GRID_NAME_MAX,
                              ),
                            })
                          }
                          onKeyDown={(event) => {
                            if (event.key !== "Enter") {
                              return;
                            }
                            event.preventDefault();
                            if (cell.lines.length >= GRID_LINE_MAX) {
                              return;
                            }
                            onCellPatch(place.index, {
                              lines: [...cell.lines, ""],
                            });
                          }}
                        />
                      ) : null}
                      {showLines
                        ? cell.lines.map((line, lineIndex) =>
                            exporting && !line.trim() ? null : (
                              <input
                                key={`gp-line-${place.index}-${lineIndex}`}
                                className="gp-cell__line"
                                value={line}
                                maxLength={GRID_LINE_LEN}
                                placeholder="LINE"
                                spellCheck={false}
                                aria-label={`Caption line ${lineIndex + 1} for photo ${place.index + 1}`}
                                onPointerDown={(event) =>
                                  event.stopPropagation()
                                }
                                onChange={(event) => {
                                  const lines = cell.lines.slice();
                                  lines[lineIndex] = event.target.value.slice(
                                    0,
                                    GRID_LINE_LEN,
                                  );
                                  onCellPatch(place.index, { lines });
                                }}
                                onKeyDown={(event) => {
                                  if (event.key === "Enter") {
                                    event.preventDefault();
                                    if (cell.lines.length >= GRID_LINE_MAX) {
                                      return;
                                    }
                                    onCellPatch(place.index, {
                                      lines: [...cell.lines, ""],
                                    });
                                  }
                                  if (event.key === "Backspace" && !line) {
                                    event.preventDefault();
                                    onCellPatch(place.index, {
                                      lines: cell.lines.filter(
                                        (_, index) => index !== lineIndex,
                                      ),
                                    });
                                  }
                                }}
                              />
                            ),
                          )
                        : null}
                      {draft.showNames &&
                      !exporting &&
                      cell.lines.length < GRID_LINE_MAX ? (
                        <button
                          type="button"
                          className="gp-cell__add-line"
                          onPointerDown={(event) => event.stopPropagation()}
                          onClick={(event) => {
                            event.stopPropagation();
                            onCellPatch(place.index, {
                              lines: [...cell.lines, ""],
                            });
                          }}
                        >
                          Add line
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
                {draft.showStats && (cell.statValue || cell.playerId) ? (
                  <label className="gp-cell__stat">
                    <input
                      value={cell.statValue}
                      maxLength={GRID_STAT_MAX}
                      placeholder="—"
                      aria-label={`Stat ${place.index + 1}`}
                      onPointerDown={(event) => event.stopPropagation()}
                      onChange={(event) =>
                        onCellPatch(place.index, {
                          statValue: event.target.value.slice(0, GRID_STAT_MAX),
                        })
                      }
                    />
                    <small>
                      <input
                        value={cell.statLabel || GRID_STAT_LABEL[draft.statKey]}
                        maxLength={8}
                        aria-label={`Stat label ${place.index + 1}`}
                        onPointerDown={(event) => event.stopPropagation()}
                        onChange={(event) =>
                          onCellPatch(place.index, {
                            statLabel: event.target.value.slice(0, 8),
                          })
                        }
                      />
                    </small>
                  </label>
                ) : null}
              </section>
            );
          })}
        </div>
        {draft.showBa !== false ? (
          <img
            className="composer-ba"
            src="/ba-logo-circled.png"
            alt=""
            aria-hidden="true"
          />
        ) : null}
      </article>
    );
  },
);
