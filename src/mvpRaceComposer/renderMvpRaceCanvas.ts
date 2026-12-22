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
import { coverPanDraw } from "../playerOfTheDayComposer/playerOfTheDayLayout";
import {
  coerceCoachStampPan,
  photoRotate,
  photoZoom,
  type PhotoPan,
} from "../playerOfTheDayComposer/playerOfTheDayState";
import {
  MR_DATE_SIZE,
  MR_FIELD,
  MR_FIELD_LIFT,
  MR_FIRST_SIZE,
  MR_INK,
  MR_INK_SOFT,
  MR_KICKER_SIZE,
  MR_LAST_SIZE,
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
  weight = 900,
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
  context.shadowColor = "transparent";
  context.shadowBlur = 0;
  context.shadowOffsetX = 0;
  context.shadowOffsetY = 0;
  context.fillText(text.toUpperCase(), x, y, w);
  setTracking(context, 0);
  context.restore();
};

const paintObsidianField = (
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  scale: number,
) => {
  const lift = context.createLinearGradient(0, 0, 0, height);
  lift.addColorStop(0, MR_FIELD_LIFT);
  lift.addColorStop(1, MR_FIELD);
  context.fillStyle = lift;
  context.fillRect(0, 0, width, height);
  const cell = 48 * scale;
  context.save();
  context.strokeStyle = "rgba(255,255,255,0.035)";
  context.lineWidth = Math.max(1, scale * 0.5);
  context.beginPath();
  for (let x = 0; x <= width + cell; x += cell) {
    context.moveTo(x, 0);
    context.lineTo(x, height);
  }
  for (let y = 0; y <= height + cell; y += cell) {
    context.moveTo(0, y);
    context.lineTo(width, y);
  }
  context.stroke();
  context.restore();
};

const paintDatePill = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) => {
  roundPlate(context, x, y, w, h, h / 2);
  context.fillStyle = MR_RANK_GOLD;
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
  const iw = photo.naturalWidth || photo.width;
  const ih = photo.naturalHeight || photo.height;
  const framed = coerceCoachStampPan(src, pan);
  const { dx, dy, dw, dh } = coverPanDraw(
    iw,
    ih,
    x,
    y,
    w,
    h,
    framed.x,
    framed.y,
    photoZoom(framed),
  );
  const rotate = photoRotate(framed);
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
  paintObsidianField(context, width, height, s);

  paintLabel(
    context,
    input.kicker,
    width / 2,
    40 * s,
    layout.title.w * s,
    MR_KICKER_SIZE * s,
    MR_KICKER_SIZE * 0.18 * s,
    "rgba(255,255,255,0.82)",
    "center",
    800,
  );

  const title = input.title || DEFAULT_MVP_RACE_TITLE;
  const lines = mvpRaceTitleLines(title, mvpRaceTitleWidth() / MR_TITLE_SIZE);
  const firstParts = mvpRaceAccentParts(lines[0] || "", input.accent);
  const firstSize = firstParts.some((part) => part.accent)
    ? MR_MVP_SIZE
    : MR_TITLE_SIZE;
  let titleY = (layout.title.y + firstSize * 0.86) * s;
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
      paintLabel(
        context,
        part.text,
        x + widths[index]! / 2,
        titleY,
        widths[index]!,
        size * s,
        size * -0.04 * s,
        part.accent ? MR_RANK_GOLD : MR_INK,
        "center",
      );
      x += widths[index]!;
    });
    titleY += lineSize * 0.92 * s;
  });

  const date = layout.date;
  paintDatePill(context, date.x * s, date.y * s, date.w * s, date.h * s);
  paintLabel(
    context,
    input.date,
    (date.x + date.w / 2) * s,
    (date.y + date.h * 0.7) * s,
    (date.w - 28) * s,
    MR_DATE_SIZE * s,
    MR_DATE_SIZE * 0.12 * s,
    MR_FIELD,
    "center",
    800,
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
    gradient.addColorStop(1, fills.to);
    context.save();
    roundPlate(context, x, y, w, h, radius);
    context.clip();
    context.fillStyle = gradient;
    context.fillRect(x, y, w, h);
    context.strokeStyle = "rgba(255, 255, 255, 0.16)";
    context.lineWidth = 1 * s;
    roundPlate(
      context,
      x + 0.5 * s,
      y + 0.5 * s,
      w - 1 * s,
      h - 1 * s,
      Math.max(0, radius - 0.5 * s),
    );
    context.stroke();
    context.save();
    context.beginPath();
    context.rect(
      parts.photo.x * s,
      parts.photo.y * s,
      parts.photo.w * s,
      parts.photo.h * s,
    );
    context.clip();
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
    context.restore();
    context.restore();

    await paintTeamLogo(
      context,
      row.teamId,
      parts.logo.x * s,
      parts.logo.y * s,
      parts.logo.w * s,
    );

    const firstPx = Math.min(26, bar.h * MR_FIRST_SIZE) * s;
    const lastPx = Math.min(52, bar.h * MR_LAST_SIZE) * s;
    const rankPx = Math.min(34, bar.h * MR_RANK_SIZE) * s;
    const copyX = parts.copy.x * s;
    const copyW = Math.max(40, parts.copy.w * s);
    const copyY = parts.copy.y * s;
    const copyMid = copyY + parts.copy.h * s * 0.5;
    const lastLines = mvpRaceLastLines(
      row.lastName,
      mvpRaceLastMaxEm(parts.copy.w, bar.h),
    );
    const lastBlock = lastPx * 0.92 * Math.max(1, lastLines.length);
    const nameTop = copyMid - (firstPx + lastBlock) / 2;
    paintLabel(
      context,
      row.firstName,
      copyX,
      nameTop + firstPx,
      copyW,
      firstPx,
      firstPx * 0.08,
      MR_INK_SOFT,
      "left",
      800,
    );
    lastLines.forEach((line, lineIndex) => {
      paintLabel(
        context,
        line,
        copyX,
        nameTop + firstPx + lastPx * 0.92 * (lineIndex + 1),
        copyW,
        lastPx,
        lastPx * -0.03,
        MR_INK,
      );
    });
    paintLabel(
      context,
      `#${index + 1}`,
      (parts.rank.x + parts.rank.w / 2) * s,
      (parts.rank.y + parts.rank.h * 0.82) * s,
      parts.rank.w * s,
      rankPx,
      rankPx * 0.02,
      MR_RANK_GOLD,
      "center",
    );
  }

  paintLeaderFrame(context, width, height, input.look, s, input.purpleFlair);
  return canvas;
};
