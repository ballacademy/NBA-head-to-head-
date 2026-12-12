import {
  paintPurpleBaGlow,
  type ComposerLook,
} from "../instagramComposer/composerLook";
import { canvasGradeFilter } from "../instagramComposer/photoGrade";
import { GRAPHIC_WIDTH } from "../standingsComposer/rankingState";
import {
  BA_INSET,
  BA_SIZE,
  BA_SRC,
  loadImage,
  paintLeaderFrame,
  paintTeamLogo,
  POSTER_FONT,
  setTracking,
} from "../leaderboardComposer/leaderboardPaint";
import { loadCorsImage } from "../lib/playerHeadshots";
import {
  photoRotate,
  photoZoom,
  type PhotoPan,
} from "../playerOfTheDayComposer/playerOfTheDayState";
import { drawCoveredTexture } from "../standingsComposer/headerTexture";
import {
  MR_ARENA_SRC,
  MR_DATE_SIZE,
  MR_FIRST_SIZE,
  MR_KICKER_SIZE,
  MR_LAST_SIZE,
  MR_MARK_ALPHA,
  MR_MVP_SIZE,
  MR_RANK_GOLD,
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
  mvpRaceLastLines,
  mvpRaceLastMaxEm,
  mvpRacePillParts,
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

const paintDateRibbon = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) => {
  const tip = Math.min(18, h * 0.45);
  context.beginPath();
  context.moveTo(x + tip, y);
  context.lineTo(x + w - tip, y);
  context.lineTo(x + w, y + h / 2);
  context.lineTo(x + w - tip, y + h);
  context.lineTo(x + tip, y + h);
  context.lineTo(x, y + h / 2);
  context.closePath();
  const dateGrad = context.createLinearGradient(x, y, x, y + h);
  dateGrad.addColorStop(0, "#e8c75a");
  dateGrad.addColorStop(0.52, "#c9a227");
  dateGrad.addColorStop(1, "#a07c12");
  context.fillStyle = dateGrad;
  context.fill();
};

const paintCutoutPhoto = async (
  context: CanvasRenderingContext2D,
  src: string | null,
  pan: PhotoPan,
  x: number,
  y: number,
  w: number,
  h: number,
  photoGrade?: boolean,
) => {
  if (!src || w < 1 || h < 1) {
    return;
  }
  const photo = src.startsWith("data:")
    ? await loadImage(src)
    : await loadCorsImage(src);
  if (!photo) {
    return;
  }
  const zoom = photoZoom(pan);
  const iw = photo.naturalWidth || photo.width;
  const ih = photo.naturalHeight || photo.height;
  const scale = Math.min(w / iw, h / ih) * zoom;
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = x + (w - dw) / 2 + (pan.x - 0.5) * Math.max(0, w - dw) * 0.4;
  const dy = y + h - dh;
  const rotate = photoRotate(pan);
  context.save();
  context.filter = canvasGradeFilter(photoGrade);
  if (rotate) {
    context.translate(dx + dw / 2, dy + dh / 2);
    context.rotate((rotate * Math.PI) / 180);
    context.drawImage(photo, -dw / 2, -dh / 2, dw, dh);
  } else {
    context.drawImage(photo, dx, dy, dw, dh);
  }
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
  context.fillStyle = "#070b14";
  context.fillRect(0, 0, width, height);
  const arena = await loadImage(MR_ARENA_SRC);
  if (arena) {
    drawCoveredTexture(context, arena, 0, 0, width, height);
  }
  context.fillStyle = "rgba(4,8,16,0.38)";
  context.fillRect(0, 0, width, height);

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

  const flare = context.createRadialGradient(
    width * 0.62,
    150 * s,
    8 * s,
    width * 0.62,
    150 * s,
    180 * s,
  );
  flare.addColorStop(0, "rgba(255,220,120,0.42)");
  flare.addColorStop(0.45, "rgba(232,199,90,0.12)");
  flare.addColorStop(1, "rgba(232,199,90,0)");
  context.fillStyle = flare;
  context.fillRect(width * 0.35, 60 * s, width * 0.5, 180 * s);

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
  paintDateRibbon(context, date.x * s, date.y * s, date.w * s, date.h * s);
  paintLabel(
    context,
    input.date,
    (date.x + date.w / 2) * s,
    (date.y + 28) * s,
    (date.w - 36) * s,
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
      const x = inset;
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
    gradient.addColorStop(0.48, fills.mid);
    gradient.addColorStop(1, fills.to);
    context.save();
    roundPlate(context, x, y, w, h, radius);
    context.clip();
    context.fillStyle = gradient;
    context.fillRect(x, y, w, h);
    context.strokeStyle = "rgba(255,255,255,0.22)";
    context.lineWidth = 1.5 * s;
    roundPlate(context, x + 0.75 * s, y + 0.75 * s, w - 1.5 * s, h - 1.5 * s, radius);
    context.stroke();
    context.save();
    context.globalAlpha = MR_MARK_ALPHA;
    await paintTeamLogo(
      context,
      row.teamId,
      parts.mark.x * s,
      parts.mark.y * s,
      parts.mark.w * s,
    );
    context.restore();
    context.restore();

    await paintCutoutPhoto(
      context,
      row.photoSrc,
      row.pan,
      parts.photo.x * s,
      parts.photo.y * s,
      parts.photo.w * s,
      parts.photo.h * s,
      input.photoGrade,
    );

    await paintTeamLogo(
      context,
      row.teamId,
      parts.logo.x * s,
      parts.logo.y * s,
      parts.logo.w * s,
    );

    const firstPx = Math.min(28, bar.h * MR_FIRST_SIZE) * s;
    const lastPx = Math.min(56, bar.h * MR_LAST_SIZE) * s;
    const rankPx = Math.min(42, bar.h * MR_RANK_SIZE) * s;
    const copyX = parts.copy.x * s;
    const copyW = Math.max(40, parts.copy.w * s);
    const copyY = parts.copy.y * s;
    paintLabel(
      context,
      row.firstName,
      copyX,
      copyY + firstPx,
      copyW,
      firstPx,
      firstPx * 0.08,
      "#fff",
    );
    const lastLines = mvpRaceLastLines(
      row.lastName,
      mvpRaceLastMaxEm(parts.copy.w, bar.h),
    );
    lastLines.forEach((line, lineIndex) => {
      paintLabel(
        context,
        line,
        copyX,
        copyY + firstPx + lastPx * 0.92 * (lineIndex + 1),
        copyW,
        lastPx,
        lastPx * -0.03,
        "#fff",
      );
    });
    paintLabel(
      context,
      `#${index + 1}`,
      parts.rank.x * s,
      (parts.rank.y + parts.rank.h * 0.82) * s,
      parts.rank.w * s,
      rankPx,
      rankPx * 0.02,
      MR_RANK_GOLD,
    );

    const pillParts = mvpRacePillParts(row);
    if (pillParts.length > 0) {
      const pill = parts.pill;
      const px = pill.x * s;
      const py = pill.y * s;
      const pw = pill.w * s;
      const ph = pill.h * s;
      context.save();
      roundPlate(context, px, py, pw, ph, ph / 2);
      context.fillStyle = "rgba(8,10,16,0.72)";
      context.fill();
      const pillSize = Math.min(18, bar.h * 0.09) * s;
      context.font = `800 ${pillSize}px ${BOARD_FONT}`;
      context.fillStyle = "rgba(255,255,255,0.92)";
      context.textBaseline = "middle";
      context.textAlign = "left";
      let cursor = px + 12 * s;
      const mid = py + ph / 2;
      pillParts.forEach((part, partIndex) => {
        if (partIndex > 0) {
          const sep = part.bullet ? "•" : "|";
          context.globalAlpha = part.bullet ? 0.7 : 0.45;
          context.fillText(sep, cursor, mid);
          cursor += context.measureText(`${sep} `).width + 4 * s;
          context.globalAlpha = 1;
        }
        const text = `${part.value} ${part.label}`;
        context.fillText(text, cursor, mid, Math.max(20, pw - (cursor - px)));
        cursor += context.measureText(`${text} `).width + 8 * s;
      });
      context.restore();
    }
  }

  paintLeaderFrame(context, width, height, input.look, s, input.purpleFlair);
  return canvas;
};
