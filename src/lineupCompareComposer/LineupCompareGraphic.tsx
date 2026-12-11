import {
  forwardRef,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  composerFlairClass,
  composerLookClass,
  type ComposerLook,
} from "../instagramComposer/composerLook";
import { composerGradeClass } from "../instagramComposer/photoGrade";
import {
  composerSlotClass,
  useComposerSlotSwap,
} from "../instagramComposer/composerSlotSwap";
import { COMPOSER_TITLE_MAX_LENGTH } from "../instagramComposer/titleLayout";
import { PhotoFrame } from "../playerOfTheDayComposer/PhotoFrame";
import type { PhotoPan } from "../playerOfTheDayComposer/playerOfTheDayState";
import { TeamLogo } from "../standingsComposer/TeamLogo";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";
import { getTeam } from "../standingsComposer/teams";
import {
  LC_NAME_H,
  LC_NAME_SIZE,
  LC_NUM_H,
  LC_NUM_SIZE,
  LC_PLATE_PAD,
  LC_SUB_LINE,
  LC_SUB_SIZE,
  LC_SUB_WEIGHT,
  LC_TITLE_CLEAR,
  LC_TITLE_SIZE,
  clampLineupCompareSlotCount,
  lineupCompareLayout,
  lineupCompareTitleWidth,
} from "./lineupCompareLayout";
import {
  LC_KICKER_MAX,
  LC_NAME_MAX,
  LC_NUM_MAX,
  LC_SUB_MAX,
  LC_TITLE_MAX,
  lineupCompareAccentParts,
  lineupCompareDisplayedKicker,
  lineupCompareFittedLastName,
  lineupCompareFitSubtitle,
  lineupComparePlateColors,
  lineupCompareSlotIndex,
  lineupCompareTitleLines,
  type LineupCompareDraft,
  type LineupCompareSide,
  type LineupCompareSlot,
} from "./lineupCompareState";

interface LineupCompareGraphicProps {
  draft: LineupCompareDraft;
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  exporting?: boolean;
  story?: boolean;
  square?: boolean;
  onBrandChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onSideChange: (side: number, patch: Partial<LineupCompareSide>) => void;
  onSlotChange: (
    side: number,
    col: number,
    patch: Partial<LineupCompareSlot>,
  ) => void;
  onPan: (side: number, col: number, pan: PhotoPan) => void;
  onUpload: (side: number, col: number, dataUrl: string) => void;
  onPick: (side: number, col: number) => void;
  onActivate: (side: number, col: number) => void;
  onSwap: (from: number, to: number) => void;
}

const fillsFor = (teamId: string | null) => {
  const team = getTeam(teamId);
  if (!team) {
    return { from: "#222", to: "#111" };
  }
  return { from: team.cellFrom, to: team.cellTo };
};

export const LineupCompareGraphic = forwardRef<
  HTMLElement,
  LineupCompareGraphicProps
>(function LineupCompareGraphic(
  {
    draft,
    look = "white",
    purpleFlair = false,
    photoGrade = false,
    exporting = false,
    story = false,
    square = false,
    onBrandChange,
    onTitleChange,
    onSideChange,
    onSlotChange,
    onPan,
    onUpload,
    onPick,
    onActivate,
    onSwap,
  },
  ref,
) {
  const localRef = useRef<HTMLElement | null>(null);
  const [unit, setUnit] = useState(1);
  const boardH = story
    ? STORY_DESIGN_HEIGHT
    : square
      ? GRAPHIC_WIDTH
      : GRAPHIC_HEIGHT;
  const lines = lineupCompareTitleLines(
    draft.title,
    lineupCompareTitleWidth() / LC_TITLE_SIZE,
  );
  const cols = clampLineupCompareSlotCount(draft.slotCount);
  const layout = lineupCompareLayout(boardH, lines.length, cols);
  const slotSwap = useComposerSlotSwap({
    enabled: !exporting,
    onSwap,
    canSwap: (from, to) =>
      Math.floor(from / cols) === Math.floor(to / cols),
  });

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
      const width = node.offsetWidth;
      if (width > 0) {
        setUnit(width / GRAPHIC_WIDTH);
      }
    };
    sync();
    if (typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <article
      ref={setRefs}
      className={[
        "lc-board",
        story ? "is-story" : "",
        square ? "is-square" : "",
        exporting ? "is-exporting" : "",
        composerLookClass(look),
        composerFlairClass(purpleFlair),
        composerGradeClass(photoGrade),
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        {
          ["--u" as string]: `${unit}px`,
          ["--lc-header" as string]: String(layout.header.h),
          ["--lc-kicker" as string]: String(layout.kickerH),
          ["--lc-pad-x" as string]: String(layout.padX),
          ["--lc-card-w" as string]: String(layout.cardW),
          ["--lc-cols" as string]: String(layout.cols),
          ["--lc-card-h" as string]: String(layout.cardH),
          ["--lc-card-gap" as string]: String(layout.cardGap),
          ["--lc-plate" as string]: String(layout.plateH),
          ["--lc-plate-pad" as string]: String(LC_PLATE_PAD),
          ["--lc-num-h" as string]: String(LC_NUM_H),
          ["--lc-num-size" as string]: String(LC_NUM_SIZE),
          ["--lc-name-h" as string]: String(LC_NAME_H),
          ["--lc-name-size" as string]: String(LC_NAME_SIZE),
          ["--lc-sub-line" as string]: String(LC_SUB_LINE),
          ["--lc-sub-size-base" as string]: String(LC_SUB_SIZE),
          ["--lc-sub-weight" as string]: String(LC_SUB_WEIGHT),
          ["--lc-title-clear" as string]: String(LC_TITLE_CLEAR),
        } as CSSProperties
      }
      aria-label="Lineup compare graphic"
    >
      <header className="lc-header">
        <input
          className="lc-brand"
          value={draft.brand}
          maxLength={24}
          aria-label="Brand label"
          spellCheck={false}
          onChange={(event) => onBrandChange(event.target.value)}
        />
        <div className="lc-title-wrap">
          <div className="lc-title-face" aria-hidden="true">
            {lines.map((line, index) => (
              <p key={`lc-line-${index}`}>
                {lineupCompareAccentParts(line, draft.accent).map(
                  (part, partIndex) =>
                    part.accent ? (
                      <em key={`lc-em-${index}-${partIndex}`}>{part.text}</em>
                    ) : (
                      <span key={`lc-tx-${index}-${partIndex}`}>
                        {part.text}
                      </span>
                    ),
                )}
              </p>
            ))}
          </div>
          <textarea
            className="lc-title-edit"
            value={draft.title}
            maxLength={Math.min(LC_TITLE_MAX, COMPOSER_TITLE_MAX_LENGTH)}
            aria-label="Lineup compare title"
            spellCheck={false}
            onChange={(event) => onTitleChange(event.target.value)}
          />
        </div>
        {draft.showBa !== false ? (
          <img
            className="composer-ba"
            src="/ba-logo-circled.png"
            alt=""
            aria-hidden="true"
          />
        ) : null}
      </header>
      <div className="lc-body">
        {draft.sides.map((side, sideIndex) => {
          const team = getTeam(side.teamId);
          const fills = fillsFor(side.teamId);
          const plates = lineupComparePlateColors(side.teamId);
          const kickerText = lineupCompareDisplayedKicker(side);
          return (
            <section
              key={`lc-side-${sideIndex}`}
              className={["lc-side", team ? "has-team" : ""]
                .filter(Boolean)
                .join(" ")}
              style={
                {
                  ["--lc-from" as string]: fills.from,
                  ["--lc-to" as string]: fills.to,
                  ["--lc-plate-fill" as string]: plates.fill,
                  ["--lc-plate-ink" as string]: plates.ink,
                  ["--lc-plate-sub" as string]: plates.sub,
                } as CSSProperties
              }
            >
              <div className="lc-kicker-row">
                <div className="lc-kicker-bar">
                  <input
                    className="lc-kicker"
                    value={kickerText}
                    maxLength={LC_KICKER_MAX}
                    aria-label={`Side ${sideIndex + 1} kicker`}
                    spellCheck={false}
                    onChange={(event) =>
                      onSideChange(sideIndex, { kicker: event.target.value })
                    }
                  />
                </div>
              </div>
              <div className="lc-cards">
                {side.slots.map((slot, col) => {
                  const index = lineupCompareSlotIndex(sideIndex, col, cols);
                  const empty = !slot.photoSrc;
                  const label =
                    `${slot.firstName} ${slot.lastName}`.trim() ||
                    `slot ${index + 1}`;
                  const fittedSub = lineupCompareFitSubtitle(
                    slot.subtitle,
                    layout.cardW,
                  );
                  return (
                    <div
                      key={`lc-card-${index}`}
                      className={[
                        "lc-card",
                        team ? "has-team" : "",
                        composerSlotClass(
                          index,
                          slotSwap.draggingFrom,
                          slotSwap.dropIndex,
                        ),
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      data-composer-slot={index}
                      data-team={team?.id}
                      onPointerDown={(event) => slotSwap.startDrag(index, event)}
                    >
                      {side.wordmark ? (
                        <span className="lc-card__word" aria-hidden="true">
                          {side.wordmark}
                        </span>
                      ) : null}
                      {team ? (
                        <div className="lc-card__backdrop" aria-hidden="true">
                          <TeamLogo
                            src={team.logoSrc}
                            label={team.id}
                            shadow={0}
                            cover
                          />
                        </div>
                      ) : null}
                      <PhotoFrame
                        src={slot.photoSrc}
                        label={label}
                        pan={slot.pan}
                        custom={slot.customPhoto}
                        empty={empty}
                        pickLabel="Pick player"
                        changeLabel="Change player"
                        onPan={(pan) => onPan(sideIndex, col, pan)}
                        onUpload={(dataUrl) =>
                          onUpload(sideIndex, col, dataUrl)
                        }
                        onPick={() => onPick(sideIndex, col)}
                        onActivate={() => onActivate(sideIndex, col)}
                        slotSwapEnabled
                      />
                      <div
                        className="lc-plate"
                        style={
                          {
                            ["--lc-sub-lines" as string]: String(
                              fittedSub.lines.length,
                            ),
                            ["--lc-sub-size" as string]: String(fittedSub.size),
                            ["--lc-sub-gap" as string]:
                              fittedSub.lines.length > 0 ? "2" : "0",
                          } as CSSProperties
                        }
                      >
                        <input
                          className="lc-num"
                          value={slot.number}
                          maxLength={LC_NUM_MAX}
                          aria-label={`${label} number`}
                          spellCheck={false}
                          onChange={(event) =>
                            onSlotChange(sideIndex, col, {
                              number: event.target.value,
                            })
                          }
                        />
                        <div className="lc-last-wrap">
                          <span className="lc-last-face" aria-hidden="true">
                            {lineupCompareFittedLastName(
                              slot.lastName,
                              layout.cardW,
                            )}
                          </span>
                          <input
                            className="lc-last"
                            value={slot.lastName}
                            maxLength={LC_NAME_MAX}
                            aria-label={`${label} last name`}
                            spellCheck={false}
                            onChange={(event) =>
                              onSlotChange(sideIndex, col, {
                                lastName: event.target.value,
                              })
                            }
                          />
                        </div>
                        <div className="lc-sub-wrap">
                          <span className="lc-sub-face" aria-hidden="true">
                            {fittedSub.lines.map((line) => (
                              <span key={`${index}-${line}`}>{line}</span>
                            ))}
                          </span>
                          <textarea
                            className="lc-sub"
                            value={slot.subtitle}
                            maxLength={LC_SUB_MAX}
                            rows={2}
                            aria-label={`${label} subtitle`}
                            spellCheck={false}
                            onChange={(event) =>
                              onSlotChange(sideIndex, col, {
                                subtitle: event.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </article>
  );
});
