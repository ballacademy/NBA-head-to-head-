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
import { ComposerTitleField } from "../instagramComposer/ComposerTitleField";
import {
  composerNameLines,
  useComposerNameStyle,
} from "../instagramComposer/composerNameStyle";
import { composerGradeClass } from "../instagramComposer/photoGrade";
import { PhotoFrame } from "../playerOfTheDayComposer/PhotoFrame";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  STORY_DESIGN_HEIGHT,
} from "../standingsComposer/rankingState";
import { getTeam } from "../standingsComposer/teams";
import { teamLogoSrc } from "../everyTeamComposer/historicalRosters";
import {
  LEADER_TITLE_MAX,
  type LeaderRow,
} from "../leaderboardComposer/leaderboardFill";
import { splitBoardLayout } from "./splitBoardLayout";
import {
  DEFAULT_SPLIT_BOARD_TITLE,
  fitSplitBoardLast,
  splitBoardBarFill,
  splitBoardInk,
  splitBoardTitleLines,
  splitBoardVisibleEntries,
  type SplitBoardDraft,
} from "./splitBoardState";
import type { PhotoPan } from "../playerOfTheDayComposer/playerOfTheDayState";

interface SplitBoardGraphicProps {
  draft: SplitBoardDraft;
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  exporting?: boolean;
  story?: boolean;
  square?: boolean;
  onKickerChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onSubtitleChange: (value: string) => void;
  onRowChange: (index: number, patch: Partial<LeaderRow>) => void;
  onPan: (pan: PhotoPan) => void;
  onUpload: (dataUrl: string) => void;
  onPick: () => void;
  onHighlight: (index: number) => void;
}

export const SplitBoardGraphic = forwardRef<HTMLElement, SplitBoardGraphicProps>(
  function SplitBoardGraphic(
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
      onHighlight,
    },
    ref,
  ) {
    const localRef = useRef<HTMLElement | null>(null);
    const [unit, setUnit] = useState(1);
    const [nameStyle] = useComposerNameStyle();
    const entries = splitBoardVisibleEntries(draft, square);
    const titleLines = splitBoardTitleLines(draft.title);
    const boardH = story
      ? STORY_DESIGN_HEIGHT
      : square
        ? GRAPHIC_WIDTH
        : GRAPHIC_HEIGHT;
    const layout = splitBoardLayout(
      entries.length,
      draft.mirror,
      boardH,
      titleLines.length,
      draft.showBa !== false,
    );
    const hotSource =
      entries.find((entry) => entry.index === draft.highlightIndex) ??
      entries[0];
    const hotIndex = hotSource?.index ?? 0;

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
          "sb-board",
          titleLines.length > 1 ? "is-title-two" : "",
          draft.mirror ? "is-mirror" : "",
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
            ["--sb-row-h" as string]: String(layout.rowH || 96),
            ["--sb-extend" as string]: String(layout.extend),
            ["--sb-logo-slot" as string]: String(layout.logoSlot),
            ["--sb-badge" as string]: String(layout.badge),
          } as CSSProperties
        }
        aria-label="Split board graphic"
      >
        <div className="sb-list">
          <header className="sb-mast">
            {draft.showBa !== false ? (
              <div className="sb-ba-lockup">
                <img
                  className="composer-ba"
                  src="/ba-logo-circled.png"
                  alt=""
                  aria-hidden="true"
                />
              </div>
            ) : null}
            <input
              className="sb-kicker"
              value={draft.kicker}
              maxLength={40}
              aria-label="Split board kicker"
              spellCheck={false}
              onChange={(event) => onKickerChange(event.target.value)}
            />
            <div className="sb-title-block">
              <ComposerTitleField
                value={draft.title}
                lines={titleLines}
                ariaLabel="Split board title"
                inputClassName="sb-title-input"
                lineClassName="sb-title-line"
                maxLength={LEADER_TITLE_MAX}
                onChange={onTitleChange}
              />
            </div>
            <input
              className="sb-sub"
              value={draft.subtitle}
              maxLength={80}
              aria-label="Split board subtitle"
              spellCheck={false}
              onChange={(event) => onSubtitleChange(event.target.value)}
            />
          </header>
          <ol className="sb-rows">
            {entries.map((entry) => {
              const row = entry.row;
              const fill = splitBoardBarFill(row.teamId);
              const ink = splitBoardInk(fill);
              const lines = composerNameLines(
                row.firstName,
                row.lastName,
                nameStyle === "last" ? "full" : nameStyle,
              );
              const logo = row.teamId
                ? getTeam(row.teamId)?.logoSrc ??
                  teamLogoSrc(row.teamId, draft.season)
                : null;
              const lastPx = Math.min(
                (layout.rowH || 96) * 0.46,
                46,
              );
              const nameAdvance =
                ((layout.barW - 148 - layout.logoSlot) /
                  Math.max(1, lastPx)) *
                0.9;
              const last =
                fitSplitBoardLast(
                  lines.family || row.lastName,
                  nameAdvance,
                ) || lines.family;
              return (
                <li
                  key={`sb-row-${entry.index}`}
                  className={
                    entry.index === hotIndex ? "sb-row is-hot" : "sb-row"
                  }
                  style={
                    {
                      ["--sb-fill" as string]: fill,
                      ["--sb-row-ink" as string]: ink,
                    } as CSSProperties
                  }
                  onClick={() => onHighlight(entry.index)}
                >
                  <div className="sb-logo-slot">
                    {logo ? (
                      <span className="sb-logo-badge">
                        <img className="sb-logo" src={logo} alt="" />
                      </span>
                    ) : null}
                  </div>
                  <div className="sb-names">
                    <input
                      className="sb-first"
                      value={lines.given}
                      aria-label={`Leader ${entry.index + 1} first name`}
                      spellCheck={false}
                      onChange={(event) =>
                        onRowChange(entry.index, {
                          firstName: event.target.value,
                        })
                      }
                    />
                    <input
                      className="sb-last"
                      value={last}
                      aria-label={`Leader ${entry.index + 1} last name`}
                      spellCheck={false}
                      onChange={(event) =>
                        onRowChange(entry.index, {
                          lastName: event.target.value,
                        })
                      }
                    />
                  </div>
                  <input
                    className="sb-value"
                    value={row.value}
                    aria-label={`Leader ${entry.index + 1} value`}
                    spellCheck={false}
                    onChange={(event) =>
                      onRowChange(entry.index, { value: event.target.value })
                    }
                  />
                </li>
              );
            })}
          </ol>
        </div>
        <div className="sb-photo">
          <PhotoFrame
            src={draft.photoSrc}
            label={DEFAULT_SPLIT_BOARD_TITLE}
            pan={draft.pan}
            custom={draft.customPhoto}
            empty={!draft.photoSrc}
            vignette
            pickLabel="Pick player"
            onPan={onPan}
            onUpload={onUpload}
            onPick={onPick}
          />
        </div>
      </article>
    );
  },
);
