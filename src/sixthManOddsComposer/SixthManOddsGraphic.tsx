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
import { PhotoFrame } from "../playerOfTheDayComposer/PhotoFrame";
import { COMPOSER_SLOT_ATTR } from "../instagramComposer/composerSlotSwap";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";
import { getTeam } from "../standingsComposer/teams";
import { teamLogoSrc } from "../everyTeamComposer/historicalRosters";
import { sixthManOddsLayout } from "./sixthManOddsLayout";
import {
  DEFAULT_SIXTH_MAN_TITLE,
  SMO_KICKER_MAX,
  SMO_LINE_MAX,
  SMO_NAME_MAX,
  SMO_ODDS_MAX,
  SMO_SUB_MAX,
  SMO_TITLE_MAX,
  sixthManRowFills,
  sixthManVisibleRows,
  type SixthManOddsDraft,
  type SixthManOddsRow,
} from "./sixthManOddsState";
import type { PhotoPan } from "../playerOfTheDayComposer/playerOfTheDayState";

interface SixthManOddsGraphicProps {
  draft: SixthManOddsDraft;
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  exporting?: boolean;
  story?: boolean;
  square?: boolean;
  onKickerChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onSubtitleChange: (value: string) => void;
  onRowChange: (index: number, patch: Partial<SixthManOddsRow>) => void;
  onPan: (index: number, pan: PhotoPan) => void;
  onUpload: (index: number, dataUrl: string) => void;
  onPick: (index: number) => void;
  onActivate: (index: number) => void;
}

export const SixthManOddsGraphic = forwardRef<
  HTMLElement,
  SixthManOddsGraphicProps
>(function SixthManOddsGraphic(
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
    onSubtitleChange,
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
  const rows = sixthManVisibleRows(draft, exporting);
  const boardH = story
    ? STORY_DESIGN_HEIGHT
    : square
      ? GRAPHIC_WIDTH
      : GRAPHIC_HEIGHT;
  const layout = sixthManOddsLayout(Math.max(1, rows.length), boardH);
  const kickerOn = Boolean(draft.kicker.trim());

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
        "smo-board",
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
          ["--smo-row-h" as string]: String(layout.rowH || 254),
        } as CSSProperties
      }
      aria-label="6MOY odds graphic"
    >
      <header className="smo-header">
        <div className="smo-lockup">
          <input
            className={kickerOn ? "smo-kicker" : "smo-kicker is-empty"}
            value={draft.kicker}
            maxLength={SMO_KICKER_MAX}
            aria-label="6MOY odds kicker"
            spellCheck={false}
            onChange={(event) => onKickerChange(event.target.value)}
          />
          <input
            className="smo-title"
            value={draft.title}
            maxLength={SMO_TITLE_MAX}
            aria-label="6MOY odds title"
            spellCheck={false}
            onChange={(event) => onTitleChange(event.target.value)}
          />
          <input
            className="smo-sub"
            value={draft.subtitle}
            maxLength={SMO_SUB_MAX}
            aria-label="6MOY odds subtitle"
            spellCheck={false}
            onChange={(event) => onSubtitleChange(event.target.value)}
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
      <ol className="smo-rows">
        {rows.map((row, index) => {
          const sourceIndex = draft.rows.indexOf(row);
          const slot = sourceIndex >= 0 ? sourceIndex : index;
          const fills = sixthManRowFills(row.teamId);
          const logo = row.teamId
            ? getTeam(row.teamId)?.logoSrc ??
              teamLogoSrc(row.teamId, draft.season)
            : null;
          const odds = row.odds.trim();
          return (
            <li
              key={`smo-row-${slot}`}
              className="smo-row"
              style={
                {
                  ["--smo-from" as string]: fills.from,
                  ["--smo-mid" as string]: fills.mid,
                  ["--smo-to" as string]: fills.to,
                } as CSSProperties
              }
            >
              {logo ? (
                <img className="smo-mark" src={logo} alt="" />
              ) : null}
              {logo ? (
                <img className="smo-logo" src={logo} alt="" />
              ) : (
                <span className="smo-logo" />
              )}
              <div className="smo-copy">
                <input
                  className="smo-first"
                  value={row.firstName}
                  maxLength={SMO_NAME_MAX}
                  aria-label={`6MOY ${slot + 1} first name`}
                  spellCheck={false}
                  onChange={(event) =>
                    onRowChange(slot, { firstName: event.target.value })
                  }
                />
                <input
                  className="smo-last"
                  value={row.lastName}
                  maxLength={SMO_NAME_MAX}
                  aria-label={`6MOY ${slot + 1} last name`}
                  spellCheck={false}
                  onChange={(event) =>
                    onRowChange(slot, { lastName: event.target.value })
                  }
                />
                <input
                  className="smo-line"
                  value={row.statLine}
                  maxLength={SMO_LINE_MAX}
                  aria-label={`6MOY ${slot + 1} season line`}
                  spellCheck={false}
                  onChange={(event) =>
                    onRowChange(slot, { statLine: event.target.value })
                  }
                />
              </div>
              <div className="smo-mug-wrap" {...{ [COMPOSER_SLOT_ATTR]: slot }}>
                {logo ? (
                  <img className="smo-mug-mark" src={logo} alt="" />
                ) : null}
                <PhotoFrame
                  src={row.photoSrc}
                  label={row.lastName || DEFAULT_SIXTH_MAN_TITLE}
                  pan={row.pan}
                  custom={row.customPhoto}
                  empty={!row.photoSrc}
                  pickLabel="Pick player"
                  changeLabel="Change player"
                  onPan={(pan) => onPan(slot, pan)}
                  onUpload={(dataUrl) => onUpload(slot, dataUrl)}
                  onPick={() => onPick(slot)}
                  onActivate={() => onActivate(slot)}
                />
                {odds || !exporting ? (
                  <input
                    className={odds ? "smo-odds" : "smo-odds is-empty"}
                    value={row.odds}
                    size={4}
                    maxLength={SMO_ODDS_MAX}
                    aria-label={`6MOY ${slot + 1} odds`}
                    placeholder="+"
                    spellCheck={false}
                    onChange={(event) =>
                      onRowChange(slot, { odds: event.target.value })
                    }
                  />
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </article>
  );
});
