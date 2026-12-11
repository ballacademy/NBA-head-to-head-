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
  LC_NUM_SIZE,
  LC_TITLE_SIZE,
  LC_WORD_SIZE,
  lineupCompareBoardHeight,
  lineupCompareCardRect,
  lineupCompareKickerRect,
  lineupCompareLayout,
} from "./lineupCompareLayout";
import {
  DEFAULT_LINEUP_COMPARE_TITLE,
  lineupCompareAccentToken,
  lineupComparePlateColors,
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

const paintTitle = (
  context: CanvasRenderingContext2D,
  title: string,
  accent: string,
  x: number,
  y: number,
  w: number,
  size: number,
) => {
  const lines = lineupCompareTitleLines(title || DEFAULT_LINEUP_COMPARE_TITLE);
  const token = lineupCompareAccentToken(accent);
  const lineH = size * 0.94;
  lines.forEach((line, index) => {
    const words = line.split(/(\s+)/);
    context.save();
    context.font = `italic 900 ${size}px ${POSTER_FONT}`;
    setTracking(context, size * -0.035);
    const widths = words.map((word) => context.measureText(word).width);
    setTracking(context, 0);
    context.restore();
    let cursor = x;
    const baseline = y + (index + 1) * lineH;
    words.forEach((word, wordIndex) => {
      const fill =
        word.toUpperCase() === token ? "#ef3b24" : "#ffffff";
      paintText(
        context,
        word.toUpperCase(),
        cursor,
        baseline,
        size,
        fill,
        "left",
        size * -0.035,
        true,
        w,
      );
      cursor += widths[wordIndex] ?? 0;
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
  const layout = lineupCompareLayout(boardH);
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
    if (team) {
      context.fillStyle = team.cellFrom;
      context.fillRect(
        kicker.x * s,
        (kicker.y + 8) * s,
        kicker.w * s,
        28 * s,
      );
      if (!logos.has(team.logoSrc)) {
        logos.set(team.logoSrc, await loadImage(team.logoSrc));
      }
      const logo = logos.get(team.logoSrc) ?? null;
      if (logo) {
        const mark = 88 * s;
        const mx =
          sideIndex === 0
            ? (kicker.x + 8) * s
            : (kicker.x + kicker.w) * s - mark;
        const my = kicker.y * s + (kicker.h * s - mark) / 2;
        context.save();
        context.globalAlpha = 0.42;
        context.drawImage(logo, mx, my, mark, mark);
        context.restore();
      }
    }
    if (side.kicker.trim()) {
      paintText(
        context,
        side.kicker.toUpperCase(),
        (kicker.x + 16) * s,
        (kicker.y + 30) * s,
        LC_KICKER_SIZE * s,
        "#fff",
        "left",
        LC_KICKER_SIZE * s * 0.14,
        false,
        kicker.w * s,
      );
    }

    for (let col = 0; col < 5; col += 1) {
      const slot = side.slots[col]!;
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
      paintText(
        context,
        slot.number,
        x + w / 2,
        py + 24 * s,
        LC_NUM_SIZE * s,
        plate.ink,
        "center",
      );
      paintText(
        context,
        slot.lastName.toUpperCase(),
        x + w / 2,
        py + 44 * s,
        LC_NAME_SIZE * s,
        plate.ink,
        "center",
        LC_NAME_SIZE * s * 0.08,
      );
      paintCellFrame(context, x, y, w, h, input.look, s);
    }
  }

  return canvas;
};
