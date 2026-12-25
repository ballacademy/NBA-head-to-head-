import {
  paintPurpleBaGlow,
  type ComposerLook,
} from "../instagramComposer/composerLook";
import { GRAPHIC_WIDTH } from "../standingsComposer/rankingState";
import {
  BA_INSET,
  BA_SIZE,
  BA_SRC,
  loadImage,
  paintLeaderFrame,
  paintLeaderPhoto,
  paintTeamLogo,
  POSTER_FONT,
  setTracking,
} from "../leaderboardComposer/leaderboardPaint";
import {
  FIELD_TEXTURE_SRC,
  drawCoveredTexture,
  paintStuddedCharcoal,
} from "../standingsComposer/headerTexture";
import {
  SMO_FIRST_TYPE,
  SMO_HAIRLINE,
  SMO_KICKER_TYPE,
  SMO_LAST_TYPE,
  SMO_LINE_TYPE,
  SMO_MUG_MARK,
  SMO_PAD_BOTTOM,
  SMO_STRIPE,
  SMO_SUB_TYPE,
  SMO_TITLE_TYPE,
  sixthManOddsBoardHeight,
  sixthManOddsLayout,
  sixthManOddsLockup,
  sixthManOddsRowParts,
  sixthManOddsRowRect,
  sixthManOddsSize,
} from "./sixthManOddsLayout";
import {
  DEFAULT_SIXTH_MAN_TITLE,
  sixthManFamilyName,
  sixthManFavoriteIndex,
  sixthManLastFit,
  sixthManLastMaxEm,
  sixthManRowFills,
  sixthManVisibleRows,
  type SixthManOddsDraft,
} from "./sixthManOddsState";

const BOARD_FONT = `Archivo, ${POSTER_FONT}`;

export type SixthManOddsRenderInput = SixthManOddsDraft & {
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  story?: boolean;
  square?: boolean;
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
  uppercase = true,
  weight = 800,
) => {
  if (!text) {
    return;
  }
  context.save();
  context.fillStyle = fill;
  context.textAlign = align;
  context.textBaseline = "alphabetic";
  context.font = `${weight} ${size}px ${BOARD_FONT}`;
  setTracking(context, tracking);
  const drawn = uppercase ? text.toUpperCase() : text;
  context.shadowColor = "transparent";
  context.shadowBlur = 0;
  context.shadowOffsetX = 0;
  context.shadowOffsetY = 0;
  context.fillText(drawn, x, y, w);
  setTracking(context, 0);
  context.restore();
};

const paintCirclePhoto = async (
  context: CanvasRenderingContext2D,
  src: string | null,
  pan: SixthManOddsDraft["rows"][number]["pan"],
  x: number,
  y: number,
  size: number,
  photoGrade: boolean | undefined,
  teamId: string | null,
  mark: { x: number; y: number; w: number; h: number },
) => {
  const cx = x + size / 2;
  const cy = y + size / 2;
  context.save();
  context.beginPath();
  context.arc(cx, cy, size / 2, 0, Math.PI * 2);
  context.clip();
  const paintMugMark = async (blend: GlobalCompositeOperation, alpha: number) => {
    if (!teamId) {
      return;
    }
    context.save();
    context.globalAlpha = alpha;
    context.globalCompositeOperation = blend;
    await paintTeamLogo(context, teamId, mark.x, mark.y, mark.w);
    context.restore();
  };
  await paintMugMark("source-over", src ? 0.12 : SMO_MUG_MARK);
  if (src) {
    await paintLeaderPhoto(context, src, pan, x, y, size, size, photoGrade);
    await paintMugMark("overlay", SMO_MUG_MARK);
  }
  context.restore();
  context.save();
  context.beginPath();
  context.arc(cx, cy, size / 2 - 0.5, 0, Math.PI * 2);
  context.strokeStyle = src
    ? "rgba(255, 255, 255, 0.72)"
    : "rgba(255, 255, 255, 0.18)";
  context.lineWidth = Math.max(1, size * 0.008);
  context.stroke();
  context.restore();
};

export const renderSixthManOddsCanvas = async (
  input: SixthManOddsRenderInput,
  scale = 2,
) => {
  const boardH = sixthManOddsBoardHeight(
    Boolean(input.story),
    Boolean(input.square),
  );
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
  const rows = sixthManVisibleRows(input, true);
  const layout = sixthManOddsLayout(Math.max(1, rows.length), boardH);
  const favorite = sixthManFavoriteIndex(rows);
  const s = scale;

  context.fillStyle = "#070707";
  context.fillRect(0, 0, width, height);

  const metal = await loadImage(FIELD_TEXTURE_SRC);
  if (metal) {
    drawCoveredTexture(
      context,
      metal,
      layout.header.x * s,
      layout.header.y * s,
      layout.header.w * s,
      layout.header.h * s,
    );
  }

  const lockup = sixthManOddsLockup(layout);
  context.save();
  context.globalAlpha = 0.35;
  paintStuddedCharcoal(
    context,
    lockup.x * s,
    lockup.y * s,
    lockup.w * s,
    lockup.h * s,
    s,
  );
  context.restore();

  const kickerOn = Boolean(input.kicker.trim());
  const title = input.title || DEFAULT_SIXTH_MAN_TITLE;
  const titleW = layout.title.w * s;
  const cx = (layout.title.x + layout.title.w / 2) * s;
  paintLabel(
    context,
    input.kicker,
    cx,
    (layout.title.y + (kickerOn ? 18 : 8)) * s,
    titleW,
    SMO_KICKER_TYPE * s,
    SMO_KICKER_TYPE * 0.18 * s,
    "rgba(255,255,255,0.82)",
    "center",
  );
  paintLabel(
    context,
    title,
    cx,
    (layout.title.y + SMO_TITLE_TYPE * 0.86) * s,
    titleW,
    SMO_TITLE_TYPE * s,
    SMO_TITLE_TYPE * -0.04 * s,
    "#fff",
    "center",
  );
  paintLabel(
    context,
    input.subtitle,
    cx,
    (layout.sub.y + layout.sub.h * 0.78) * s,
    titleW,
    SMO_SUB_TYPE * s,
    SMO_SUB_TYPE * 0.18 * s,
    "rgba(255,255,255,0.7)",
    "center",
  );

  if (input.showBa !== false) {
    const ba = await loadImage(BA_SRC);
    if (ba) {
      const size = BA_SIZE * s;
      const inset = BA_INSET * s;
      const x = width - inset - size;
      const y = inset;
      if (input.purpleFlair) {
        paintPurpleBaGlow(context, x, y, size);
      }
      context.drawImage(ba, x, y, size, size);
    }
  }

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index]!;
    const bar = sixthManOddsRowRect(layout, index);
    const parts = sixthManOddsRowParts(bar);
    const fills = sixthManRowFills(row.teamId);
    const x = bar.x * s;
    const y = bar.y * s;
    const w = bar.w * s;
    const h = bar.h * s;
    context.save();
    context.beginPath();
    if (typeof context.roundRect === "function") {
      context.roundRect(x, y, w, h, layout.radius * s);
    } else {
      context.rect(x, y, w, h);
    }
    context.clip();
    context.fillStyle = fills.from;
    context.fillRect(x, y, w, h);
    context.fillStyle = fills.to;
    context.fillRect(x, y + h * 0.68, w, h * 0.32);
    if (fills.stripe) {
      context.fillRect(x, y, SMO_STRIPE * s, h);
    }
    if (fills.hairline) {
      context.fillRect(x, y, w, SMO_HAIRLINE * s);
    }
    context.strokeStyle = "rgba(255, 255, 255, 0.16)";
    context.lineWidth = 1 * s;
    context.stroke();
    context.restore();

    if (row.teamId) {
      context.save();
      context.beginPath();
      context.arc(
        (parts.logo.x + parts.logo.w / 2) * s,
        (parts.logo.y + parts.logo.h / 2) * s,
        (parts.logo.w / 2) * s,
        0,
        Math.PI * 2,
      );
      context.fillStyle = "rgba(255,255,255,0.08)";
      context.fill();
      context.restore();
    }
    await paintTeamLogo(
      context,
      row.teamId,
      parts.logo.x * s,
      parts.logo.y * s,
      parts.logo.w * s,
    );

    const lastFit = sixthManLastFit(
      sixthManFamilyName(row.lastName),
      sixthManLastMaxEm(parts.copy.w, bar.h),
    );
    const firstPx = Math.min(24, bar.h * SMO_FIRST_TYPE) * s;
    const lastPx = Math.min(56, bar.h * SMO_LAST_TYPE) * lastFit.sizeRatio * s;
    const linePx = Math.min(15, bar.h * SMO_LINE_TYPE) * s;
    const copyX = parts.copy.x * s;
    const copyW = Math.max(40, parts.copy.w * s);
    const midY = (bar.y + bar.h / 2) * s;
    paintLabel(
      context,
      row.firstName,
      copyX,
      midY - lastPx * 0.55,
      copyW,
      firstPx,
      firstPx * 0.08,
      "rgba(255,255,255,0.88)",
    );
    paintLabel(
      context,
      lastFit.text || row.lastName,
      copyX,
      midY + lastPx * 0.28,
      copyW,
      lastPx,
      lastPx * -0.04,
      "#fff",
    );
    paintLabel(
      context,
      row.statLine,
      copyX,
      midY + lastPx * 0.55 + linePx,
      copyW,
      linePx,
      linePx * 0.04,
      "rgba(255,255,255,0.62)",
    );

    const isFav = favorite === index;
    const oddsPx = sixthManOddsSize(bar.h, isFav) * s;
    const ox = parts.odds.x * s;
    const oy = parts.odds.y * s;
    const ow = parts.odds.w * s;
    const oh = parts.odds.h * s;
    const odds = row.odds.trim();
    context.save();
    context.beginPath();
    if (typeof context.roundRect === "function") {
      context.roundRect(ox, oy, ow, oh, 4 * s);
    } else {
      context.rect(ox, oy, ow, oh);
    }
    context.fillStyle = odds ? "#c81e1e" : "rgba(12,12,12,0.45)";
    context.fill();
    context.restore();
    paintLabel(
      context,
      odds,
      ox + ow / 2,
      oy + oh * 0.68,
      ow - 12 * s,
      oddsPx,
      oddsPx * -0.04,
      odds ? "#fff" : "rgba(255,255,255,0.4)",
      "center",
      false,
      isFav ? 900 : 800,
    );

    await paintCirclePhoto(
      context,
      row.photoSrc,
      row.pan,
      parts.mug.x * s,
      parts.mug.y * s,
      parts.mug.w * s,
      input.photoGrade,
      row.teamId,
      {
        x: parts.mark.x * s,
        y: parts.mark.y * s,
        w: parts.mark.w * s,
        h: parts.mark.h * s,
      },
    );
  }

  context.fillStyle = "#070707";
  context.fillRect(
    0,
    (layout.rows.y + layout.rows.h) * s,
    width,
    SMO_PAD_BOTTOM * s,
  );

  paintLeaderFrame(context, width, height, input.look, s, input.purpleFlair);
  return canvas;
};
