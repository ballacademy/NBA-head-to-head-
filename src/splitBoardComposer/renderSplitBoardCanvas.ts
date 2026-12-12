import {
  paintPurpleBaGlow,
  type ComposerLook,
} from "../instagramComposer/composerLook";
import { composerNameLines, readComposerNameStyle } from "../instagramComposer/composerNameStyle";
import { GRAPHIC_WIDTH } from "../standingsComposer/rankingState";
import {
  BA_SRC,
  loadImage,
  paintLeaderFrame,
  paintLeaderPhoto,
  paintTeamLogo,
  POSTER_FONT,
  setTracking,
} from "../leaderboardComposer/leaderboardPaint";
import {
  SB_FIRST_CAP,
  SB_FIRST_TYPE,
  SB_KICKER_TYPE,
  SB_LAST_CAP,
  SB_LAST_TYPE,
  SB_PANEL,
  SB_SUB_TYPE,
  SB_TITLE_TWO_TYPE,
  SB_TITLE_TYPE,
  SB_VALUE_CAP,
  SB_VALUE_TYPE,
  splitBoardBoardHeight,
  splitBoardLayout,
  splitBoardRowParts,
  splitBoardRowRect,
} from "./splitBoardLayout";
import {
  DEFAULT_SPLIT_BOARD_TITLE,
  fitSplitBoardLast,
  splitBoardBarFill,
  splitBoardInk,
  splitBoardTitleLines,
  splitBoardVisibleEntries,
  type SplitBoardDraft,
} from "./splitBoardState";

const BOARD_FONT = `Archivo, ${POSTER_FONT}`;

export type SplitBoardRenderInput = SplitBoardDraft & {
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  story?: boolean;
  square?: boolean;
};

const mixBadgeFill = (fill: string) => {
  const raw = fill.replace("#", "");
  if (raw.length !== 6) {
    return "rgba(255,255,255,0.92)";
  }
  const channel = (slice: string) => Number.parseInt(slice, 16);
  const r = Math.round(channel(raw.slice(0, 2)) * 0.16 + 255 * 0.84);
  const g = Math.round(channel(raw.slice(2, 4)) * 0.16 + 255 * 0.84);
  const b = Math.round(channel(raw.slice(4, 6)) * 0.16 + 255 * 0.84);
  return `rgb(${r},${g},${b})`;
};

const paintLogoBadge = async (
  context: CanvasRenderingContext2D,
  teamId: string | null,
  badge: { x: number; y: number; w: number; h: number },
  fill: string,
  scale: number,
) => {
  if (!teamId) {
    return;
  }
  const s = scale;
  const x = badge.x * s;
  const y = badge.y * s;
  const d = badge.w * s;
  const cx = x + d / 2;
  const cy = y + d / 2;
  context.save();
  context.beginPath();
  context.arc(cx, cy, d / 2, 0, Math.PI * 2);
  context.fillStyle = mixBadgeFill(fill);
  context.shadowColor = "rgba(0,0,0,0.28)";
  context.shadowBlur = 3 * s;
  context.shadowOffsetY = 1 * s;
  context.fill();
  context.shadowColor = "transparent";
  context.strokeStyle = "rgba(17,17,17,0.16)";
  context.lineWidth = Math.max(1, s);
  context.stroke();
  context.clip();
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  const pad = d * 0.14;
  if (teamId) {
    await paintTeamLogo(context, teamId, x + pad, y + pad, d - pad * 2);
  }
  context.restore();
};

const paintLabel = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  w: number,
  size: number,
  tracking: number,
  fill: string,
  align: CanvasTextAlign = "left",
) => {
  if (!text) {
    return;
  }
  context.save();
  context.fillStyle = fill;
  context.textAlign = align;
  context.textBaseline = "alphabetic";
  context.font = `800 ${size}px ${BOARD_FONT}`;
  setTracking(context, tracking);
  context.fillText(text.toUpperCase(), x, y, w);
  setTracking(context, 0);
  context.restore();
};

export const renderSplitBoardCanvas = async (
  input: SplitBoardRenderInput,
  scale = 2,
) => {
  const boardH = splitBoardBoardHeight(Boolean(input.story), Boolean(input.square));
  const width = GRAPHIC_WIDTH * scale;
  const height = boardH * scale;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Could not open canvas");
  }
  await document.fonts?.ready.catch(() => undefined);
  const entries = splitBoardVisibleEntries(input, Boolean(input.square));
  const titleLines = splitBoardTitleLines(input.title || DEFAULT_SPLIT_BOARD_TITLE);
  const layout = splitBoardLayout(
    entries.length,
    input.mirror,
    boardH,
    titleLines.length,
    input.showBa !== false,
  );
  const s = scale;
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  const photo = layout.photo;
  const list = layout.list;
  await paintLeaderPhoto(
    context,
    input.photoSrc,
    input.pan,
    photo.x * s,
    photo.y * s,
    photo.w * s,
    photo.h * s,
    input.photoGrade,
  );
  context.fillStyle = SB_PANEL;
  context.fillRect(list.x * s, list.y * s, list.w * s, list.h * s);

  paintLabel(
    context,
    input.kicker,
    layout.kicker.x * s,
    (layout.kicker.y + layout.kicker.h * 0.82) * s,
    layout.kicker.w * s,
    SB_KICKER_TYPE * s,
    0.8 * s,
    "#111",
  );
  const titleSize =
    (titleLines.length > 1 ? SB_TITLE_TWO_TYPE : SB_TITLE_TYPE) * s;
  titleLines.forEach((line, index) => {
    paintLabel(
      context,
      line,
      layout.title.x * s,
      (layout.title.y + (index + 1) * (layout.title.h / titleLines.length) - 8) *
        s,
      layout.title.w * s,
      titleSize,
      -3.2 * s,
      "#111",
    );
  });
  paintLabel(
    context,
    input.subtitle,
    layout.subtitle.x * s,
    (layout.subtitle.y + layout.subtitle.h * 0.78) * s,
    layout.subtitle.w * s,
    SB_SUB_TYPE * s,
    0.5 * s,
    "#111",
  );

  const nameStyle = readComposerNameStyle();
  const hotSource =
    entries.find((entry) => entry.index === input.highlightIndex) ?? entries[0];
  const hotIndex = hotSource?.index ?? -1;
  const ordered = [
    ...entries.filter((entry) => entry.index !== hotIndex),
    ...entries.filter((entry) => entry.index === hotIndex),
  ];

  for (const entry of ordered) {
    const highlighted = entry.index === hotIndex;
    const packedIndex = entries.findIndex((item) => item.index === entry.index);
    const bar = splitBoardRowRect(
      layout,
      packedIndex,
      highlighted,
      input.mirror,
    );
    const fill = splitBoardBarFill(entry.row.teamId);
    const ink = splitBoardInk(fill);
    context.save();
    context.fillStyle = fill;
    if (highlighted) {
      context.shadowColor = "rgba(0,0,0,0.35)";
      context.shadowBlur = 10 * s;
      context.shadowOffsetX = 4 * s;
      context.shadowOffsetY = 3 * s;
    }
    context.fillRect(bar.x * s, bar.y * s, bar.w * s, bar.h * s);
    context.restore();
    const parts = splitBoardRowParts(layout, bar);
    await paintLogoBadge(
      context,
      entry.row.teamId,
      parts.badge,
      fill,
      s,
    );
    const lines = composerNameLines(
      entry.row.firstName,
      entry.row.lastName,
      nameStyle === "last" ? "full" : nameStyle,
    );
    const firstPx = Math.min(bar.h * SB_FIRST_TYPE, SB_FIRST_CAP) * s;
    const lastPx = Math.min(bar.h * SB_LAST_TYPE, SB_LAST_CAP) * s;
    const valuePx = Math.min(bar.h * SB_VALUE_TYPE, SB_VALUE_CAP) * s;
    const nameX = parts.names.x * s;
    const nameW = parts.names.w * s;
    const midY = (bar.y + bar.h / 2) * s;
    if (lines.given) {
      paintLabel(
        context,
        lines.given,
        nameX,
        midY - lastPx * 0.28,
        nameW,
        firstPx,
        0.9 * s,
        ink,
      );
    }
    paintLabel(
      context,
      fitSplitBoardLast(
        lines.family || entry.row.lastName,
        (nameW / Math.max(1, lastPx)) * 0.9,
      ) || lines.family,
      nameX,
      midY + lastPx * 0.62,
      nameW,
      lastPx,
      -2.2 * s,
      ink,
    );
    paintLabel(
      context,
      entry.row.value,
      (bar.x + bar.w - 16) * s,
      midY + valuePx * 0.32,
      parts.value.w * s,
      valuePx,
      -1.2 * s,
      ink,
      "right",
    );
  }

  if (input.showBa !== false && layout.ba.w > 0) {
    const ba = await loadImage(BA_SRC);
    if (ba) {
      const x = layout.ba.x * s;
      const y = layout.ba.y * s;
      const size = layout.ba.w * s;
      if (input.purpleFlair) {
        paintPurpleBaGlow(context, x, y, size);
      }
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(ba, x, y, size, size);
    }
  }
  paintLeaderFrame(context, width, height, input.look, s, input.purpleFlair);
  return canvas;
};
