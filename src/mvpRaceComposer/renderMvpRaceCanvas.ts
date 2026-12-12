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
  paintBoardField,
} from "../standingsComposer/headerTexture";
import {
  MR_DATE_SIZE,
  MR_FIRST_SIZE,
  MR_KICKER_SIZE,
  MR_LAST_SIZE,
  MR_MVP_SIZE,
  MR_RANK_SIZE,
  MR_TITLE_SIZE,
  mvpRaceBoardHeight,
  mvpRaceLayout,
  mvpRaceRowParts,
  mvpRaceRowRect,
} from "./mvpRaceLayout";
import {
  DEFAULT_MVP_RACE_TITLE,
  mvpRaceAccentParts,
  mvpRaceRowFills,
  mvpRaceTitleLines,
  mvpRaceTitleWidth,
  type MvpRaceDraft,
} from "./mvpRaceState";

const BOARD_FONT = POSTER_FONT;

export type MvpRaceRenderInput = MvpRaceDraft & {
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  story?: boolean;
  square?: boolean;
};

const roundPlate = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  context.beginPath();
  if (typeof context.roundRect === "function") {
    context.roundRect(x, y, w, h, r);
    return;
  }
  context.rect(x, y, w, h);
};

const paintMetalText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  w: number,
  size: number,
  tracking: number,
  gold: boolean,
  align: CanvasTextAlign = "center",
) => {
  if (!text) {
    return;
  }
  context.save();
  context.textAlign = align;
  context.textBaseline = "alphabetic";
  context.font = `900 ${size}px ${BOARD_FONT}`;
  setTracking(context, tracking);
  const grad = context.createLinearGradient(x, y - size, x, y);
  if (gold) {
    grad.addColorStop(0, "#f8e7a0");
    grad.addColorStop(0.38, "#e8c75a");
    grad.addColorStop(0.74, "#b8860b");
    grad.addColorStop(1, "#f3d56a");
  } else {
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.36, "#d8dbe0");
    grad.addColorStop(0.7, "#8f949b");
    grad.addColorStop(1, "#f2f3f5");
  }
  context.fillStyle = grad;
  context.shadowColor = "rgba(0,0,0,0.55)";
  context.shadowBlur = 0;
  context.shadowOffsetY = Math.max(1, size * 0.03);
  context.fillText(text.toUpperCase(), x, y, w);
  setTracking(context, 0);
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
  context.font = `900 ${size}px ${BOARD_FONT}`;
  setTracking(context, tracking);
  context.shadowColor = "rgba(0,0,0,0.45)";
  context.shadowOffsetX = Math.max(1, size * 0.04);
  context.shadowOffsetY = Math.max(1, size * 0.05);
  context.fillText(text.toUpperCase(), x, y, w);
  setTracking(context, 0);
  context.restore();
};

const paintDiamond = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
) => {
  const cx = x + size / 2;
  const cy = y + size / 2;
  context.save();
  context.translate(cx, cy);
  context.rotate(Math.PI / 4);
  context.fillStyle = "#fff";
  context.shadowColor = "rgba(0,0,0,0.4)";
  context.shadowBlur = size * 0.12;
  context.shadowOffsetY = size * 0.08;
  context.fillRect(-size / 2, -size / 2, size, size);
  context.restore();
  context.save();
  context.fillStyle = "#111";
  context.beginPath();
  context.moveTo(cx - size * 0.18, cy);
  context.lineTo(cx - size * 0.02, cy - size * 0.12);
  context.lineTo(cx - size * 0.02, cy + size * 0.12);
  context.closePath();
  context.fill();
  context.beginPath();
  context.moveTo(cx + size * 0.18, cy);
  context.lineTo(cx + size * 0.02, cy - size * 0.12);
  context.lineTo(cx + size * 0.02, cy + size * 0.12);
  context.closePath();
  context.fill();
  context.restore();
};

export const renderMvpRaceCanvas = async (
  input: MvpRaceRenderInput,
  scale = 2,
) => {
  const boardH = mvpRaceBoardHeight(Boolean(input.story), Boolean(input.square));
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
  const rows = input.rows;
  const layout = mvpRaceLayout(Math.max(1, rows.length), boardH);
  const s = scale;
  const metal = await loadImage(FIELD_TEXTURE_SRC);
  paintBoardField(context, metal, width, height);
  if (metal) {
    drawCoveredTexture(context, metal, 0, 0, width, height);
  }

  paintLabel(
    context,
    input.kicker,
    width / 2,
    46 * s,
    layout.title.w * s,
    MR_KICKER_SIZE * s,
    MR_KICKER_SIZE * 0.18 * s,
    "rgba(255,255,255,0.82)",
    "center",
  );

  const title = input.title || DEFAULT_MVP_RACE_TITLE;
  const lines = mvpRaceTitleLines(title, mvpRaceTitleWidth() / MR_TITLE_SIZE);
  let titleY = 130 * s;
  lines.forEach((line) => {
    const parts = mvpRaceAccentParts(line, input.accent);
    const widths = parts.map((part) => {
      const size = part.accent ? MR_MVP_SIZE : MR_TITLE_SIZE;
      context.save();
      context.font = `900 ${size * s}px ${BOARD_FONT}`;
      setTracking(context, size * -0.04 * s);
      const w = context.measureText(part.text.toUpperCase()).width;
      setTracking(context, 0);
      context.restore();
      return w;
    });
    const total = widths.reduce((sum, w) => sum + w, 0);
    let x = width / 2 - total / 2;
    const lineSize = parts.some((part) => part.accent)
      ? MR_MVP_SIZE
      : MR_TITLE_SIZE;
    parts.forEach((part, index) => {
      const size = part.accent ? MR_MVP_SIZE : MR_TITLE_SIZE;
      paintMetalText(
        context,
        part.text,
        x + widths[index]! / 2,
        titleY,
        widths[index]!,
        size * s,
        size * -0.04 * s,
        part.accent,
        "center",
      );
      x += widths[index]!;
    });
    titleY += lineSize * 0.92 * s;
  });

  const date = layout.date;
  const dateGrad = context.createLinearGradient(
    date.x * s,
    date.y * s,
    date.x * s,
    (date.y + date.h) * s,
  );
  dateGrad.addColorStop(0, "#e8c75a");
  dateGrad.addColorStop(0.52, "#c9a227");
  dateGrad.addColorStop(1, "#a07c12");
  context.fillStyle = dateGrad;
  context.fillRect(date.x * s, date.y * s, date.w * s, date.h * s);
  paintLabel(
    context,
    input.date,
    (date.x + date.w / 2) * s,
    (date.y + 28) * s,
    (date.w - 24) * s,
    MR_DATE_SIZE * s,
    MR_DATE_SIZE * 0.16 * s,
    "#1a1408",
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
    const bar = mvpRaceRowRect(layout, index);
    const parts = mvpRaceRowParts(bar);
    const fills = mvpRaceRowFills(row.teamId);
    const x = bar.x * s;
    const y = bar.y * s;
    const w = bar.w * s;
    const h = bar.h * s;
    const radius = layout.radius * s;
    const gradient = context.createLinearGradient(x, y, x + w, y);
    gradient.addColorStop(0, fills.from);
    gradient.addColorStop(1, fills.to);
    context.save();
    roundPlate(context, x, y, w, h, radius);
    context.clip();
    context.fillStyle = gradient;
    context.fillRect(x, y, w, h);
    context.save();
    context.globalAlpha = 0.16;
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
    const rankPx = Math.min(28, bar.h * MR_RANK_SIZE) * s;
    const firstPx = Math.min(32, bar.h * MR_FIRST_SIZE) * s;
    const lastPx = Math.min(52, bar.h * MR_LAST_SIZE) * s;
    const copyX = (parts.copy.x + 4) * s;
    const copyW = Math.max(40, (parts.copy.w - 12) * s);
    const midY = (bar.y + bar.h / 2) * s;
    paintLabel(
      context,
      `#${index + 1}`,
      copyX,
      midY - lastPx * 0.55,
      copyW,
      rankPx,
      rankPx * 0.04,
      "#fff",
    );
    paintLabel(
      context,
      row.firstName,
      copyX,
      midY - lastPx * 0.08,
      copyW,
      firstPx,
      firstPx * 0.04,
      "#fff",
    );
    paintLabel(
      context,
      row.lastName,
      copyX,
      midY + lastPx * 0.62,
      copyW,
      lastPx,
      lastPx * -0.03,
      "#fff",
    );
    await paintLeaderPhoto(
      context,
      row.photoSrc,
      row.pan,
      parts.photo.x * s,
      parts.photo.y * s,
      parts.photo.w * s,
      parts.photo.h * s,
      input.photoGrade,
    );
    paintDiamond(
      context,
      parts.diamond.x * s,
      parts.diamond.y * s,
      parts.diamond.w * s,
    );
    context.restore();
  }

  paintLeaderFrame(context, width, height, input.look, s, input.purpleFlair);
  return canvas;
};
