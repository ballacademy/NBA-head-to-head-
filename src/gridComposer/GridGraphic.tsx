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
  GRID_PAD,
  gridBoardHeight,
  gridCellRect,
  gridHeaderHeight,
  gridInnerRect,
  gridPlacements,
  GRAPHIC_WIDTH,
} from "./gridLayout";
import {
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
  onKickerChange: (value: string) => void;
  onPan: (index: number, pan: PhotoPan) => void;
  onUpload: (index: number, dataUrl: string) => void;
  onPick: (index: number) => void;
  onSwap: (from: number, to: number) => void;
  onActivate?: (index: number) => void;
  onStatChange?: (index: number, statValue: string) => void;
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
      onKickerChange,
      onPan,
      onUpload,
      onPick,
      onSwap,
      onActivate,
      onStatChange,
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
    const headerH = gridHeaderHeight(draft);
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
        {draft.showKicker ? (
          <input
            className="gp-kicker"
            value={draft.kicker}
            maxLength={48}
            spellCheck={false}
            aria-label="Kicker"
            placeholder="KICKER"
            style={{
              top: u(GRID_PAD / 2),
              left: u(GRID_PAD),
              right: u(GRID_PAD),
            }}
            onChange={(event) => onKickerChange(event.target.value)}
          />
        ) : null}
        {draft.showTitle ? (
          <header
            className="gp-title-plate"
            style={{
              top: u(draft.showKicker ? GRID_PAD + 22 : GRID_PAD / 2),
              left: u(GRID_PAD),
              right: u(GRID_PAD),
              height: u(headerH - (draft.showKicker ? GRID_PAD + 22 : GRID_PAD / 2) - 8),
            }}
          >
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
            const cell = draft.cells[place.index] ?? {
              playerId: null,
              photoSrc: null,
              customPhoto: false,
              pan: { x: 0.5, y: 0.22, zoom: 1, rotate: 0 },
              statValue: "",
            };
            const player = getPlayer(cell.playerId);
            const team = player ? getTeam(player.team) : null;
            const wash = draft.showTeamColor && team ? getTeamColors(player!.team).primary : "";
            const rect = gridCellRect(draft, place, story, square);
            const name = cellName(cell, nameStyle);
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
                  ["--team-color" as string]: wash || "#d4af37",
                }}
                onPointerDown={(event: ReactPointerEvent) => {
                  onActivate?.(place.index);
                  slotSwap.startDrag(place.index, event);
                }}
              >
                {draft.showTeamColor && wash ? (
                  <span className="gp-cell__wash" aria-hidden="true" />
                ) : null}
                {draft.showLogos && team ? (
                  <div className="gp-cell__logo" aria-hidden="true">
                    <TeamLogo src={team.logoSrc} label={team.name} shadow={0} />
                  </div>
                ) : null}
                <PhotoFrame
                  src={cell.photoSrc}
                  label={name || `Pick player ${place.index + 1}`}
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
                  <span className="gp-cell__rank" aria-hidden="true">
                    {place.index + 1}
                  </span>
                ) : null}
                {draft.showNames && name ? (
                  <p className="gp-cell__name">{name}</p>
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
                        onStatChange?.(place.index, event.target.value)
                      }
                    />
                    <small>{GRID_STAT_LABEL[draft.statKey]}</small>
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
