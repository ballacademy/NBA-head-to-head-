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
import { COMPOSER_TITLE_MAX_LENGTH } from "../instagramComposer/titleLayout";
import { PhotoFrame } from "../playerOfTheDayComposer/PhotoFrame";
import type { PhotoPan } from "../playerOfTheDayComposer/playerOfTheDayState";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";
import { getTeam } from "../standingsComposer/teams";
import { teamLogoSrc } from "../everyTeamComposer/historicalRosters";
import { mvpRaceLayout, mvpRaceRowParts, mvpRaceRowRect } from "./mvpRaceLayout";
import {
  DEFAULT_MVP_RACE_TITLE,
  MR_DATE_MAX,
  MR_KICKER_MAX,
  MR_NAME_MAX,
  MR_STAT_MAX,
  MR_TITLE_MAX,
  mvpRaceAccentParts,
  mvpRaceLastLines,
  mvpRaceLastMaxEm,
  mvpRacePillParts,
  mvpRaceRowFills,
  mvpRaceRowOccupied,
  mvpRaceTitleLines,
  mvpRaceTitleWidth,
  type MvpRaceDraft,
  type MvpRaceRow,
} from "./mvpRaceState";

interface MvpRaceGraphicProps {
  draft: MvpRaceDraft;
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  exporting?: boolean;
  story?: boolean;
  square?: boolean;
  onKickerChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onRowChange: (index: number, patch: Partial<MvpRaceRow>) => void;
  onPan: (index: number, pan: PhotoPan) => void;
  onUpload: (index: number, dataUrl: string) => void;
  onPick: (index: number) => void;
  onActivate: (index: number) => void;
}

const unitBox = (rect: { x: number; y: number; w: number; h: number }) =>
  ({
    left: `calc(${rect.x} * var(--u))`,
    top: `calc(${rect.y} * var(--u))`,
    width: `calc(${rect.w} * var(--u))`,
    height: `calc(${rect.h} * var(--u))`,
  }) as CSSProperties;

export const MvpRaceGraphic = forwardRef<HTMLElement, MvpRaceGraphicProps>(
  function MvpRaceGraphic(
    {
      draft,
      look = "white",
      purpleFlair = false,
      photoGrade = false,
      exporting = false,
      story = false,
      square = false,
      onKickerChange,
      onTitleChange,
      onDateChange,
      onRowChange,
      onPan,
      onUpload,
      onPick,
      onActivate,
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
    const layout = mvpRaceLayout(Math.max(1, draft.rows.length), boardH);
    const lines = mvpRaceTitleLines(
      draft.title || DEFAULT_MVP_RACE_TITLE,
      mvpRaceTitleWidth() / 62,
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

    return (
      <article
        ref={setRefs}
        className={[
          "mr-board",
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
            ["--mr-header" as string]: String(layout.header.h),
            ["--mr-row-h" as string]: String(layout.rowH),
            ["--mr-gap" as string]: String(layout.gap),
            ["--mr-radius" as string]: String(layout.radius),
            ["--mr-title-clear" as string]: String(layout.title.x),
          } as CSSProperties
        }
        aria-label="MVP race graphic"
      >
        <header className="mr-header">
          <input
            className="mr-kicker"
            value={draft.kicker}
            maxLength={MR_KICKER_MAX}
            aria-label="MVP race kicker"
            spellCheck={false}
            onChange={(event) => onKickerChange(event.target.value)}
          />
          <div className="mr-title-wrap">
            <div className="mr-flare" aria-hidden="true" />
            <div className="mr-title-face" aria-hidden="true">
              {lines.map((line, index) => (
                <p key={`mr-line-${index}`}>
                  {mvpRaceAccentParts(line, draft.accent).map(
                    (part, partIndex) =>
                      part.accent ? (
                        <em key={`mr-em-${index}-${partIndex}`}>{part.text}</em>
                      ) : (
                        <span key={`mr-tx-${index}-${partIndex}`}>
                          {part.text}
                        </span>
                      ),
                  )}
                </p>
              ))}
            </div>
            <textarea
              className="mr-title-edit"
              value={draft.title}
              maxLength={Math.min(MR_TITLE_MAX, COMPOSER_TITLE_MAX_LENGTH)}
              aria-label="MVP race title"
              spellCheck={false}
              onChange={(event) => onTitleChange(event.target.value)}
            />
          </div>
          <input
            className="mr-date"
            value={draft.date}
            maxLength={MR_DATE_MAX}
            aria-label="MVP race date"
            spellCheck={false}
            onChange={(event) => onDateChange(event.target.value)}
          />
          {draft.showBa !== false ? (
            <img
              className="composer-ba"
              src="/ba-logo-circled.png"
              alt=""
              aria-hidden="true"
            />
          ) : null}
        </header>
        <ol className="mr-rows">
          {draft.rows.map((row, index) => {
            const fills = mvpRaceRowFills(row.teamId);
            const logo = row.teamId
              ? getTeam(row.teamId)?.logoSrc ??
                teamLogoSrc(row.teamId, draft.season)
              : null;
            const bar = mvpRaceRowRect(layout, index);
            const parts = mvpRaceRowParts(bar);
            const local = (rect: { x: number; y: number; w: number; h: number }) =>
              unitBox({
                x: rect.x - bar.x,
                y: rect.y - bar.y,
                w: rect.w,
                h: rect.h,
              });
            const lastLines = mvpRaceLastLines(
              row.lastName,
              mvpRaceLastMaxEm(parts.copy.w, bar.h),
            );
            const pill = mvpRacePillParts(row);
            const occupied = mvpRaceRowOccupied(row);
            const firstSize = Math.min(28, bar.h * 0.12);
            const lastSize = Math.min(56, bar.h * 0.24);
            return (
              <li
                key={`mr-row-${index}`}
                className="mr-row"
                style={
                  {
                    ["--mr-from" as string]: fills.from,
                    ["--mr-mid" as string]: fills.mid,
                    ["--mr-to" as string]: fills.to,
                  } as CSSProperties
                }
              >
                {logo ? <img className="mr-mark" src={logo} alt="" /> : null}
                {logo ? (
                  <img
                    className="mr-logo"
                    src={logo}
                    alt=""
                    style={local(parts.logo)}
                  />
                ) : null}
                <div className="mr-copy" style={local(parts.copy)}>
                  <input
                    className="mr-first"
                    value={row.firstName}
                    maxLength={MR_NAME_MAX}
                    aria-label={`MVP race ${index + 1} first name`}
                    spellCheck={false}
                    style={{
                      height: `calc(${firstSize} * var(--u))`,
                      fontSize: `calc(${firstSize} * var(--u))`,
                    }}
                    onChange={(event) =>
                      onRowChange(index, { firstName: event.target.value })
                    }
                  />
                  <div
                    className="mr-last-wrap"
                    style={{ minHeight: `calc(${lastSize * (lastLines.length || 1) * 0.92} * var(--u))` }}
                  >
                    <div className="mr-last-face" aria-hidden="true">
                      {(lastLines.length > 0 ? lastLines : [""]).map(
                        (line, lineIndex) => (
                          <p
                            key={`mr-last-${index}-${lineIndex}`}
                            style={{ fontSize: `calc(${lastSize} * var(--u))` }}
                          >
                            {line}
                          </p>
                        ),
                      )}
                    </div>
                    <textarea
                      className="mr-last-edit"
                      value={row.lastName}
                      maxLength={MR_NAME_MAX}
                      aria-label={`MVP race ${index + 1} last name`}
                      spellCheck={false}
                      style={{ fontSize: `calc(${lastSize} * var(--u))` }}
                      onChange={(event) =>
                        onRowChange(index, { lastName: event.target.value })
                      }
                    />
                  </div>
                </div>
                <input
                  className="mr-rank"
                  value={`#${index + 1}`}
                  readOnly
                  aria-label={`MVP race rank ${index + 1}`}
                  tabIndex={-1}
                  style={{
                    ...local(parts.rank),
                    fontSize: `calc(${Math.min(42, bar.h * 0.2)} * var(--u))`,
                  }}
                />
                {occupied || pill.length > 0 ? (
                  <div
                    className={pill.length > 0 ? "mr-pill" : "mr-pill is-empty"}
                    style={{
                      ...local(parts.pill),
                      fontSize: `calc(${Math.min(18, bar.h * 0.09)} * var(--u))`,
                    }}
                  >
                    {(pill.length > 0
                      ? pill
                      : [
                          { value: row.ppg, label: "PPG", bullet: false },
                          { value: row.apg, label: "APG", bullet: false },
                          { value: row.rpg, label: "RPG", bullet: false },
                          { value: row.record, label: "RECORD", bullet: true },
                        ]
                    ).map((part) => {
                      const key = part.label.toLowerCase() as
                        | "ppg"
                        | "apg"
                        | "rpg"
                        | "record";
                      return (
                        <span
                          key={`mr-pill-${index}-${part.label}`}
                          className={
                            part.bullet ? "mr-pill-seg is-bullet" : "mr-pill-seg"
                          }
                        >
                          <input
                            className="mr-stat"
                            value={row[key]}
                            maxLength={MR_STAT_MAX}
                            aria-label={`MVP race ${index + 1} ${part.label}`}
                            spellCheck={false}
                            onChange={(event) =>
                              onRowChange(index, { [key]: event.target.value })
                            }
                          />
                          <span className="mr-pill-label">{part.label}</span>
                        </span>
                      );
                    })}
                  </div>
                ) : null}
                <div className="mr-photo" style={local(parts.photo)}>
                  <PhotoFrame
                    src={row.photoSrc}
                    label={row.lastName || DEFAULT_MVP_RACE_TITLE}
                    pan={row.pan}
                    custom={row.customPhoto}
                    empty={!row.photoSrc}
                    pickLabel="Pick player"
                    changeLabel="Change player"
                    onPan={(pan) => onPan(index, pan)}
                    onUpload={(dataUrl) => onUpload(index, dataUrl)}
                    onPick={() => onPick(index)}
                    onActivate={() => onActivate(index)}
                  />
                </div>
              </li>
            );
          })}
        </ol>
      </article>
    );
  },
);
