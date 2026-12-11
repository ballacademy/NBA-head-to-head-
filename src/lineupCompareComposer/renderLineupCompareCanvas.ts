import {
  paintCellFrame,
  paintPurpleBaGlow,
  type ComposerLook,
} from "../instagramComposer/composerLook";
import { everyTeamLogoBackdrop } from "../everyTeamComposer/everyTeamLayout";
import { loadCorsImage } from "../lib/playerHeadshots";
import { coverPanDraw } from "../playerOfTheDayComposer/playerOfTheDayLayout";
import {
  photoRotate,
  photoZoom,
} from "../playerOfTheDayComposer/playerOfTheDayState";
import {
  applyPhotoGrade,
  canvasGradeFilter,
} from "../instagramComposer/photoGrade";
import {
  BA_INSET,
  BA_SIZE,
  BA_SRC,
  POSTER_FONT,
  setTracking,
} from "../leaderboardComposer/leaderboardPaint";
import {
  FIELD_TEXTURE_SRC,
  drawCoveredTexture,
  paintBoardField,
} from "../standingsComposer/headerTexture";
import { drawCoveredLogo } from "../standingsComposer/logoDraw";
import { GRAPHIC_WIDTH } from "../standingsComposer/rankingState";
import { getTeam } from "../standingsComposer/teams";
import {
  LC_BRAND_SIZE,
  LC_KICKER_SIZE,
  LC_NAME_SIZE,
  LC_NAME_TRACK,
  LC_NAME_WEIGHT,
  LC_NUM_SIZE,
  LC_NUM_TRACK,
  LC_PLATE_TEXT_INSET,
  LC_SUB_TRACK,
  LC_SUB_WEIGHT,
  LC_TITLE_SIZE,
  LC_TITLE_TRACK,
  LC_WORD_SIZE,
  clampLineupCompareSlotCount,
  lineupCompareBoardHeight,
  lineupComparePlateTypeLayout,
  lineupCompareCardRect,
  lineupCompareKickerRect,
  lineupCompareLayout,
  lineupCompareTitleWidth,
} from "./lineupCompareLayout";
import {
  DEFAULT_LINEUP_COMPARE_TITLE,
  emptyLineupCompareSlot,
  lineupCompareAccentParts,
  lineupCompareDisplayedKicker,
  lineupCompareFittedLastName,
  lineupComparePlateColors,
  lineupCompareFitSubtitle,
  lineupCompareTitleLines,
  type LineupCompareDraft,
} from "./lineupCompareState";

export type LineupCompareRenderInput = LineupCompareDraft & {
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  story?: boolean;
  square?: boolean;
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.naturalWidth > 0 ? image : null);
    image.onerror = () => resolve(null);
    image.src = src;
  });

const paintText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  fill: string,
  align: CanvasTextAlign,
  tracking = 0,
  italic = false,
  maxW?: number,
) => {
  context.save();
  context.fillStyle = fill;
  context.textAlign = align;
  context.textBaseline = "alphabetic";
  context.font = `${italic ? "italic " : ""}900 ${size}px ${POSTER_FONT}`;
  setTracking(context, tracking);
  context.shadowColor = "rgba(0,0,0,0.72)";
  context.shadowOffsetX = Math.max(1, size * 0.03);
  context.shadowOffsetY = Math.max(1, size * 0.04);
  context.fillText(text, x, y, maxW);
  setTracking(context, 0);
  context.restore();
};

const paintPlateText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  fill: string,
  weight: number,
  tracking: number,
  maxW?: number,
) => {
  context.save();
  context.fillStyle = fill;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `${weight} ${size}px ${POSTER_FONT}`;
  setTracking(context, tracking);
  context.shadowColor = "transparent";
  context.fillText(text, x, y, maxW);
  setTracking(context, 0);
  context.restore();
};

const measureTitleRun = (
  context: CanvasRenderingContext2D,
  text: string,
  size: number,
) => {
  context.save();
  context.font = `italic 900 ${size}px ${POSTER_FONT}`;
  setTracking(context, size * LC_TITLE_TRACK);
  const spaces = (text.match(/ /g) ?? []).length;
  let width = context.measureText(text).width + spaces * size * 0.18;
  if (/^\s+$/.test(text)) {
    width = Math.max(width, size * 0.46 * text.length);
  }
  setTracking(context, 0);
  context.restore();
  return width;
};

const paintTitle = (
  context: CanvasRenderingContext2D,
  title: string,
  accent: string,
  x: number,
  y: number,
  w: number,
  size: number,
) => {
  const lines = lineupCompareTitleLines(
    title || DEFAULT_LINEUP_COMPARE_TITLE,
    w / size,
  );
  const lineH = size * 0.92;
  lines.forEach((line, index) => {
    const parts = lineupCompareAccentParts(line, accent);
    const total = parts.reduce(
      (sum, part) => sum + measureTitleRun(context, part.text.toUpperCase(), size),
      0,
    );
    let cursor = x + Math.max(0, (w - total) / 2);
    const baseline = y + (index + 1) * lineH;
    parts.forEach((part) => {
      const text = part.text.toUpperCase();
      const width = measureTitleRun(context, text, size);
      paintText(
        context,
        text,
        cursor,
        baseline,
        size,
        part.accent ? "#ef3b24" : "#ffffff",
        "left",
        size * LC_TITLE_TRACK,
        true,
      );
      cursor += width;
    });
  });
};

const paintSlotPhoto = async (
  context: CanvasRenderingContext2D,
  src: string | null,
  pan: LineupCompareDraft["sides"][number]["slots"][number]["pan"],
  x: number,
  y: number,
  w: number,
  h: number,
  photoGrade: boolean,
) => {
  if (!src) {
    return;
  }
  const photo = src.startsWith("data:")
    ? await loadImage(src)
    : await loadCorsImage(src);
  if (!photo) {
    return;
  }
  const dest = coverPanDraw(
    photo.naturalWidth || photo.width,
    photo.naturalHeight || photo.height,
    x,
    y,
    w,
    h,
    pan.x,
    pan.y,
    photoZoom(pan),
  );
  const rotate = photoRotate(pan);
  context.save();
  context.beginPath();
  context.rect(x, y, w, h);
  context.clip();
  context.filter = canvasGradeFilter(photoGrade);
  if (rotate) {
    context.translate(x + w / 2, y + h / 2);
    context.rotate((rotate * Math.PI) / 180);
    context.drawImage(
      photo,
      dest.dx - (x + w / 2),
      dest.dy - (y + h / 2),
      dest.dw,
      dest.dh,
    );
  } else {
    context.drawImage(photo, dest.dx, dest.dy, dest.dw, dest.dh);
  }
  context.restore();
  applyPhotoGrade(context, x, y, w, h, photoGrade);
};

export const renderLineupCompareCanvas = async (
  input: LineupCompareRenderInput,
  scale = 2,
) => {
  const boardH = lineupCompareBoardHeight(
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
  const s = scale;
  const titleLines = lineupCompareTitleLines(
    input.title || DEFAULT_LINEUP_COMPARE_TITLE,
    lineupCompareTitleWidth() / LC_TITLE_SIZE,
  );
  const cols = clampLineupCompareSlotCount(input.slotCount);
  const layout = lineupCompareLayout(boardH, titleLines.length, cols);
  const metal = await loadImage(FIELD_TEXTURE_SRC);
  paintBoardField(context, metal, width, height);
  if (metal) {
    drawCoveredTexture(
      context,
      metal,
      0,
      0,
      width,
      layout.header.h * s,
    );
  }

  paintText(
    context,
    (input.brand || "BALLACADEMY").toUpperCase(),
    width / 2,
    36 * s,
    LC_BRAND_SIZE * s,
    "#fff",
    "center",
    (LC_BRAND_SIZE * s) * 0.18,
  );
  paintTitle(
    context,
    input.title,
    input.accent,
    layout.title.x * s,
    layout.title.y * s,
    layout.title.w * s,
    LC_TITLE_SIZE * s,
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

  const logos = new Map<string, HTMLImageElement | null>();
  for (let sideIndex = 0; sideIndex < 2; sideIndex += 1) {
    const side = input.sides[sideIndex]!;
    const team = getTeam(side.teamId);
    const kicker = lineupCompareKickerRect(layout, sideIndex);
    const kickerText = lineupCompareDisplayedKicker(side).toUpperCase();
    if (kickerText) {
      context.save();
      context.font = `900 ${LC_KICKER_SIZE * s}px ${POSTER_FONT}`;
      setTracking(context, LC_KICKER_SIZE * s * 0.14);
      const textW = context.measureText(kickerText).width;
      setTracking(context, 0);
      context.restore();
      const barH = 32 * s;
      const barW = Math.min(kicker.w * s, Math.max(textW + 36 * s, kicker.w * 0.74 * s));
      const barX = kicker.x * s + (kicker.w * s - barW) / 2;
      const barY = (kicker.y + 8) * s;
      if (team) {
        context.fillStyle = team.cellFrom;
        context.fillRect(barX, barY, barW, barH);
      }
      paintText(
        context,
        kickerText,
        kicker.x * s + (kicker.w * s) / 2,
        barY + 24 * s,
        LC_KICKER_SIZE * s,
        "#fff",
        "center",
        LC_KICKER_SIZE * s * 0.14,
        false,
        barW - 20 * s,
      );
    }

    for (let col = 0; col < cols; col += 1) {
      const slot = side.slots[col] ?? emptyLineupCompareSlot();
      const rect = lineupCompareCardRect(layout, sideIndex, col);
      const x = rect.x * s;
      const y = rect.y * s;
      const w = rect.w * s;
      const h = rect.h * s;
      if (team) {
        const gradient = context.createLinearGradient(x, y, x, y + h);
        gradient.addColorStop(0, team.cellFrom);
        gradient.addColorStop(1, team.cellTo);
        context.fillStyle = gradient;
        context.fillRect(x, y, w, h);
        context.save();
        context.beginPath();
        context.rect(x, y, w, h);
        context.clip();
        if (side.wordmark) {
          context.save();
          context.translate(x + w * 0.5, y + h * 0.38);
          context.rotate((-12 * Math.PI) / 180);
          paintText(
            context,
            side.wordmark.toUpperCase(),
            0,
            0,
            LC_WORD_SIZE * s,
            "rgba(255,255,255,0.22)",
            "center",
            LC_WORD_SIZE * s * -0.06,
            true,
          );
          context.restore();
        }
        if (!logos.has(team.logoSrc)) {
          logos.set(team.logoSrc, await loadImage(team.logoSrc));
        }
        const logo = logos.get(team.logoSrc) ?? null;
        if (logo) {
          const lift = everyTeamLogoBackdrop(team.id);
          context.save();
          context.globalAlpha = lift.alpha * 0.82;
          context.filter =
            lift.brightness === 1 ? "none" : `brightness(${lift.brightness})`;
          drawCoveredLogo(context, logo, x, y, w, h, {
            cacheKey: `${team.logoSrc}-cover`,
          });
          context.restore();
        }
        context.restore();
      } else {
        context.fillStyle = "#161616";
        context.fillRect(x, y, w, h);
      }
      await paintSlotPhoto(
        context,
        slot.photoSrc,
        slot.pan,
        x,
        y,
        w,
        h - layout.plateH * s,
        input.photoGrade === true,
      );
      const plate = lineupComparePlateColors(side.teamId);
      const py = y + h - layout.plateH * s;
      context.fillStyle = plate.fill;
      context.fillRect(x, py, w, layout.plateH * s);
      const fittedSub = lineupCompareFitSubtitle(slot.subtitle, rect.w);
      const type = lineupComparePlateTypeLayout(
        layout.plateH,
        fittedSub.lines.length,
        fittedSub.size,
      );
      const textW = Math.max(8, w - LC_PLATE_TEXT_INSET * s);
      paintPlateText(
        context,
        slot.number,
        x + w / 2,
        py + type.numberY * s,
        LC_NUM_SIZE * s,
        plate.ink,
        LC_NAME_WEIGHT,
        LC_NUM_TRACK * LC_NUM_SIZE * s,
        textW,
      );
      paintPlateText(
        context,
        lineupCompareFittedLastName(slot.lastName, rect.w),
        x + w / 2,
        py + type.nameY * s,
        LC_NAME_SIZE * s,
        plate.ink,
        LC_NAME_WEIGHT,
        LC_NAME_TRACK * LC_NAME_SIZE * s,
        textW,
      );
      fittedSub.lines.forEach((line, subIndex) => {
        paintPlateText(
          context,
          line,
          x + w / 2,
          py + type.subY(subIndex) * s,
          fittedSub.size * s,
          plate.sub,
          LC_SUB_WEIGHT,
          LC_SUB_TRACK * fittedSub.size * s,
          textW,
        );
      });
      paintCellFrame(context, x, y, w, h, input.look, s);
    }
  }

  return canvas;
};
