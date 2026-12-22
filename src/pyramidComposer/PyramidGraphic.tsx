import { forwardRef, useLayoutEffect, useRef, useState } from "react";
import {
  composerSlotClass,
  useComposerSlotSwap,
} from "../instagramComposer/composerSlotSwap";
import {
  composerFlairClass,
  composerLookClass,
  type ComposerLook,
} from "../instagramComposer/composerLook";
import { formatComposerName, useComposerNameStyle } from "../instagramComposer/composerNameStyle";
import { composerGradeClass } from "../instagramComposer/photoGrade";
import { composerBaClearance } from "../instagramComposer/composerBaMark";
import {
  COMPOSER_TITLE_MAX_LENGTH,
  onComposerTextChange,
} from "../instagramComposer/titleLayout";
import { PhotoFrame } from "../playerOfTheDayComposer/PhotoFrame";
import {
  coerceCoachStampPan,
  type PhotoPan,
} from "../playerOfTheDayComposer/playerOfTheDayState";
import { ET_LOGO_FIT } from "../everyTeamComposer/everyTeamLayout";
import { TeamLogo } from "../standingsComposer/TeamLogo";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";
import { getTeam } from "../standingsComposer/teams";
import {
  PYR_BRAND_H,
  PYR_BRAND_Y,
  PYR_DEFAULT_ROWS,
  PYR_HEADER_H,
  PYR_TITLE_H,
  PYR_TITLE_Y,
  pyramidMetrics,
} from "./pyramidLayout";
import { fitPyramidNameSize, type PyramidSlot } from "./pyramidState";

interface PyramidGraphicProps {
  brand: string;
  title: string;
  slots: PyramidSlot[];
  rows?: number;
  rowLabels?: string[];
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  showBa?: boolean;
  showNames?: boolean;
  showRankPip?: boolean;
  exporting?: boolean;
  story?: boolean;
  onBrandChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onPick: (index: number) => void;
  onHover?: (index: number) => void;
  onPan: (index: number, pan: PhotoPan) => void;
  onUpload: (index: number, dataUrl: string) => void;
  onSwap?: (from: number, to: number) => void;
}

export const PyramidGraphic = forwardRef<HTMLElement, PyramidGraphicProps>(
  function PyramidGraphic(
    {
      brand,
      title,
      slots,
      rows = PYR_DEFAULT_ROWS,
      rowLabels = [],
      look = "white",
      purpleFlair = false,
      photoGrade = false,
      showBa = true,
      showNames = true,
      showRankPip = true,
      exporting = false,
      story = false,
      onBrandChange,
      onTitleChange,
      onPick,
      onHover,
      onPan,
      onUpload,
      onSwap,
    },
    ref,
  ) {
    const localRef = useRef<HTMLElement | null>(null);
    const [nameStyle] = useComposerNameStyle();
    const [unit, setUnit] = useState(0.4);
    const slotSwap = useComposerSlotSwap({
      enabled: !exporting,
      onSwap,
    });
    const metrics = pyramidMetrics(
      rows,
      story ? STORY_DESIGN_HEIGHT : GRAPHIC_HEIGHT,
    );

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

    let cursor = 0;

    return (
      <article
        ref={setRefs}
        className={[
          "pyr-board",
          exporting ? "is-exporting" : "",
          composerLookClass(look),
          composerFlairClass(purpleFlair),
          composerGradeClass(photoGrade),
          story ? "is-story" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={
          {
            ["--u" as string]: `${unit}px`,
            ["--pyr-cell" as string]: String(metrics.cellW),
            ["--pyr-cell-h" as string]: String(metrics.cellH),
            ["--pyr-col-gap" as string]: String(metrics.colGap),
            ["--pyr-row-gap" as string]: String(metrics.rowGap),
            ["--pyr-pad-x" as string]: String(metrics.padX),
            ["--pyr-pop" as string]: "0",
            ["--pyr-pad-top" as string]: String(metrics.padTop),
            ["--pyr-header-h" as string]: String(PYR_HEADER_H),
            ["--pyr-brand-y" as string]: String(PYR_BRAND_Y),
            ["--pyr-brand-h" as string]: String(PYR_BRAND_H),
            ["--pyr-title-h" as string]: String(PYR_TITLE_H),
            ["--pyr-title-y" as string]: String(PYR_TITLE_Y),
            ["--ba-clearance" as string]: String(composerBaClearance()),
          } as React.CSSProperties
        }
        aria-label="Instagram pyramid graphic"
      >
        {showBa ? (
          <img
            className="composer-ba"
            src="/ba-logo-circled.png"
            alt=""
            aria-hidden="true"
          />
        ) : null}
        <header className="pyr-header">
          <input
            className="pyr-brand"
            value={brand}
            maxLength={24}
            spellCheck={false}
            aria-label="Brand label"
            onChange={(event) => onComposerTextChange(event, onBrandChange, 24)}
          />
          <div className="pyr-title-plate">
            <input
              className="pyr-title"
              value={title}
              maxLength={COMPOSER_TITLE_MAX_LENGTH}
              spellCheck={false}
              aria-label="Pyramid title"
              onChange={(event) =>
                onComposerTextChange(
                  event,
                  onTitleChange,
                  COMPOSER_TITLE_MAX_LENGTH,
                )
              }
            />
          </div>
        </header>
        <div className="pyr-rows">
          {metrics.rows.map((count, row) => {
            const start = cursor;
            cursor += count;
            const rowLabel = (rowLabels[row] ?? "").trim();
            return (
              <div
                key={`pyr-row-${row}`}
                className="pyr-row"
                style={
                  {
                    ["--cols" as string]: count,
                    ["--z" as string]: String(row + 1),
                  } as React.CSSProperties
                }
              >
                {rowLabel ? (
                  <span className="pyr-row-label">{rowLabel}</span>
                ) : null}
                {Array.from({ length: count }, (_, col) => {
                  const index = start + col;
                  const slot = slots[index];
                  if (!slot) {
                    return null;
                  }
                  const empty = !slot.photoSrc;
                  const name = formatComposerName(
                    slot.firstName,
                    slot.lastName,
                    nameStyle,
                  );
                  const label = name || `slot ${index + 1}`;
                  const team = getTeam(slot.teamId);
                  return (
                    <section
                      key={`pyr-cell-${index}`}
                      className={[
                        "pyr-cell",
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
                      style={
                        team
                          ? ({
                              ["--cell-from" as string]: team.cellFrom,
                              ["--cell-to" as string]: team.cellTo,
                              ["--team-from" as string]: team.cellFrom,
                              ["--team-to" as string]: team.cellTo,
                            } as React.CSSProperties)
                          : undefined
                      }
                      aria-label={`Pyramid slot ${index + 1}`}
                      onPointerEnter={() => onHover?.(index)}
                      onPointerDown={(event) => {
                        onHover?.(index);
                        slotSwap.startDrag(index, event);
                      }}
                    >
                      {team ? (
                        <div className="pyr-cell__backdrop" aria-hidden="true">
                          <TeamLogo
                            src={team.logoSrc}
                            label={team.id}
                            fitX={ET_LOGO_FIT}
                            fitY={ET_LOGO_FIT}
                          />
                        </div>
                      ) : null}
                      <PhotoFrame
                        src={slot.photoSrc}
                        label={label}
                        pan={coerceCoachStampPan(slot.photoSrc, slot.pan)}
                        custom={slot.customPhoto}
                        empty={empty}
                        pop={false}
                        knockoutStamp={Boolean(team)}
                        slotSwapEnabled={!exporting && Boolean(onSwap)}
                        onActivate={() => onHover?.(index)}
                        onPan={(pan) => onPan(index, pan)}
                        onUpload={(dataUrl) => onUpload(index, dataUrl)}
                        onUploadMany={(urls) =>
                          urls.forEach((url, offset) =>
                            onUpload(index + offset, url),
                          )
                        }
                        onPick={() => onPick(index)}
                      />
                      {showRankPip ? (
                        <span
                          className={[
                            "pyr-cell__pip",
                            index < 3 ? "is-medal" : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          aria-hidden="true"
                        >
                          {index + 1}
                        </span>
                      ) : null}
                      {showNames && name ? (
                        <p
                          className="pyr-cell__name"
                          style={{
                            fontSize: `calc(${fitPyramidNameSize(name, metrics.cellW - 24, 16)} * var(--u))`,
                          }}
                        >
                          {name}
                        </p>
                      ) : null}
                    </section>
                  );
                })}
              </div>
            );
          })}
        </div>
      </article>
    );
  },
);
