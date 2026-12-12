import {
  FRAME_BLACK,
  FRAME_WHITE,
  paintPurpleBaGlow,
  paintPurplePlateEdge,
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
  SMO_KICKER_TYPE,
  SMO_LAST_TYPE,
  SMO_LINE_TYPE,
  SMO_MARK,
  SMO_MUG_MARK,
  SMO_ODDS_TYPE,
  SMO_SUB_TYPE,
  SMO_TITLE_TYPE,
  sixthManOddsBoardHeight,
  sixthManOddsLayout,
  sixthManOddsLockup,
  sixthManOddsRowParts,
  sixthManOddsRowRect,
} from "./sixthManOddsLayout";
import {
  DEFAULT_SIXTH_MAN_TITLE,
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
  const drawn = uppercase ? text.toUpperCase() : text;
  context.shadowBlur = 0;
  if (size >= SMO_TITLE_TYPE * 0.7) {
    context.shadowColor = "rgba(0,0,0,0.32)";
    context.shadowOffsetX = Math.max(1, 2 * (size / 28));
    context.shadowOffsetY = Math.max(1, 2.4 * (size / 28));
    context.fillText(drawn, x, y, w);
  }
  context.shadowColor =
    size >= SMO_TITLE_TYPE * 0.7 ? "rgba(0,0,0,0.82)" : "rgba(0,0,0,0.72)";
  context.shadowOffsetX = Math.max(1, 1 * (size / 28));
  context.shadowOffsetY = Math.max(1, 1.2 * (size / 28));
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
    const mark = size * 1.18;
    await paintTeamLogo(
      context,
      teamId,
      cx - mark / 2,
      cy - mark / 2 - mark * 0.03,
      mark,
    );
    context.restore();
  };
  await paintMugMark("source-over", src ? 0.22 : SMO_MUG_MARK);
  if (src) {
    await paintLeaderPhoto(context, src, pan, x, y, size, size, photoGrade);
    await paintMugMark("overlay", SMO_MUG_MARK);
  }
  context.restore();
  if (!src) {
    context.save();
    context.beginPath();
    context.arc(cx, cy, size / 2, 0, Math.PI * 2);
    context.strokeStyle = "rgba(255, 255, 255, 0.18)";
    context.lineWidth = Math.max(1.5, size * 0.012);
    context.stroke();
    context.restore();
  }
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
  paintStuddedCharcoal(
    context,
    lockup.x * s,
    lockup.y * s,
    lockup.w * s,
    lockup.h * s,
    s,
  );
  if (input.look !== "none") {
    context.save();
    context.strokeStyle = input.look === "black" ? FRAME_BLACK : FRAME_WHITE;
    context.lineWidth = 3 * s;
    context.strokeRect(
      (lockup.x + 1.5) * s,
      (lockup.y + 1.5) * s,
      (lockup.w - 3) * s,
      (lockup.h - 3) * s,
    );
    context.restore();
  }
  if (input.purpleFlair) {
    paintPurplePlateEdge(
      context,
      lockup.x * s,
      lockup.y * s,
      lockup.w * s,
      lockup.h * s,
      s,
    );
  }

  const kickerOn = Boolean(input.kicker.trim());
  const title = input.title || DEFAULT_SIXTH_MAN_TITLE;
  const titleW = (lockup.w - 144) * s;
  const cx = (lockup.x + lockup.w / 2) * s;
  paintLabel(
    context,
    input.kicker,
    cx,
    (lockup.y + (kickerOn ? 42 : 64)) * s,
    titleW,
    SMO_KICKER_TYPE * s,
    3.2 * s,
    "rgba(255,255,255,0.82)",
    "center",
  );
  paintLabel(
    context,
    title,
    cx,
    (lockup.y + (kickerOn ? 118 : 128)) * s,
    titleW,
    SMO_TITLE_TYPE * s,
    -3 * s,
    "#fff",
    "center",
  );
  paintLabel(
    context,
    input.subtitle,
    cx,
    (lockup.y + (kickerOn ? 164 : 172)) * s,
    titleW,
    SMO_SUB_TYPE * s,
    0.3 * s,
    "rgba(255,255,255,0.92)",
    "center",
    false,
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
    const gradient = context.createLinearGradient(
      bar.x * s,
      bar.y * s,
      (bar.x + bar.w) * s,
      bar.y * s,
    );
    gradient.addColorStop(0, fills.from);
    gradient.addColorStop(0.46, fills.mid);
    gradient.addColorStop(1, fills.to);
    context.fillStyle = gradient;
    context.fillRect(bar.x * s, bar.y * s, bar.w * s, bar.h * s);

    context.save();
    context.globalAlpha = SMO_MARK;
    await paintTeamLogo(
      context,
      row.teamId,
      parts.mark.x * s,
      parts.mark.y * s,
      parts.mark.w * s,
    );
    context.restore();
    await paintTeamLogo(
      context,
      row.teamId,
      parts.logo.x * s,
      parts.logo.y * s,
      parts.logo.w * s,
    );

    const firstPx = Math.min(28, bar.h * SMO_FIRST_TYPE) * s;
    const lastPx = Math.min(72, bar.h * SMO_LAST_TYPE) * s;
    const linePx = Math.min(22, bar.h * SMO_LINE_TYPE) * s;
    const copyX = (parts.copy.x + 4) * s;
    const copyW = Math.max(40, (parts.copy.w - 16) * s);
    const midY = (bar.y + bar.h / 2) * s;
    paintLabel(
      context,
      row.firstName,
      copyX,
      midY - lastPx * 0.42,
      copyW,
      firstPx,
      1.6 * s,
      "#fff",
    );
    paintLabel(
      context,
      row.lastName,
      copyX,
      midY + lastPx * 0.42,
      copyW,
      lastPx,
      -2.8 * s,
      "#fff",
    );
    paintLabel(
      context,
      row.statLine,
      copyX,
      midY + lastPx * 0.72 + linePx,
      copyW,
      linePx,
      0.4 * s,
      "rgba(255,255,255,0.92)",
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
    );

    const odds = row.odds.trim();
    if (odds) {
      const ox = (parts.odds.x + parts.odds.w / 2) * s;
      const oy = (parts.odds.y + parts.odds.h / 2) * s;
      const r = (parts.odds.w / 2) * s;
      context.save();
      context.beginPath();
      context.arc(ox, oy, r, 0, Math.PI * 2);
      context.fillStyle = "#c81e1e";
      context.shadowColor = "rgba(0,0,0,0.45)";
      context.shadowBlur = 6 * s;
      context.shadowOffsetY = 2 * s;
      context.fill();
      context.restore();
      paintLabel(
        context,
        odds,
        ox,
        oy + SMO_ODDS_TYPE * 0.32 * s,
        parts.odds.w * s,
        SMO_ODDS_TYPE * s,
        -0.6 * s,
        "#fff",
        "center",
        false,
      );
    }
  }

  paintLeaderFrame(context, width, height, input.look, s, input.purpleFlair);
  return canvas;
};
