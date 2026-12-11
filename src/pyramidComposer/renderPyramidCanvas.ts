import { everyTeamLogoBackdrop } from "../everyTeamComposer/everyTeamLayout";
import {
  clipToInnerFrame,
  paintCellFrame,
  paintPurpleBaGlow,
  paintPurpleCornerBloom,
  paintPurplePlateEdge,
  type ComposerLook,
} from "../instagramComposer/composerLook";
import {
  formatComposerName,
  readComposerNameStyle,
} from "../instagramComposer/composerNameStyle";
import {
  applyPhotoGrade,
  canvasGradeFilter,
} from "../instagramComposer/photoGrade";
import { loadCorsImage } from "../lib/playerHeadshots";
import { coverPanDraw } from "../playerOfTheDayComposer/playerOfTheDayLayout";
import {
  photoRotate,
  photoZoom,
} from "../playerOfTheDayComposer/playerOfTheDayState";
import {
  BANNER_STUD_STEP,
  FIELD_TEXTURE_SRC,
  drawBannerInterior,
  drawCoveredTexture,
  paintBoardField,
} from "../standingsComposer/headerTexture";
import { drawCoveredLogo } from "../standingsComposer/logoDraw";
import { canvasToPngBlob } from "../standingsComposer/renderStandingsCanvas";
import { getTeam, type NbaTeam } from "../standingsComposer/teams";
import {
  STORY_DESIGN_HEIGHT,
  standingsBrandLabel,
} from "../standingsComposer/rankingState";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  PYR_BA_INSET,
  PYR_BA_SIZE,
  PYR_BRAND_H,
  PYR_BRAND_SIZE,
  PYR_BRAND_TRACK,
  PYR_BRAND_Y,
  PYR_CELL_FILL,
  PYR_CELL_STUD,
  PYR_DEFAULT_ROWS,
  PYR_TITLE_SIZE,
  PYR_TITLE_TRACK,
  pyramidCellRect,
  pyramidSlotCount,
  pyramidTitlePlate,
} from "./pyramidLayout";
import { DEFAULT_BRAND, pyramidTitle, type PyramidSlot } from "./pyramidState";

export { canvasToPngBlob };

const POSTER_FONT = "Montserrat, ui-sans-serif, system-ui, sans-serif";

const paintPyramidCellFill = (
  context: CanvasRenderingContext2D,
  texture: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  scale: number,
) => {
  context.save();
  context.beginPath();
  context.rect(x, y, w, h);
  context.clip();
  context.fillStyle = PYR_CELL_FILL;
  context.fillRect(x, y, w, h);
  const blade = context.createLinearGradient(x, y, x + w, y + h);
  blade.addColorStop(0, "rgba(255, 255, 255, 0.4)");
  blade.addColorStop(0.16, "rgba(232, 200, 255, 0.32)");
  blade.addColorStop(0.42, "rgba(176, 38, 255, 0.55)");
  blade.addColorStop(0.7, "rgba(106, 0, 230, 0.88)");
  blade.addColorStop(1, "rgba(36, 0, 96, 1)");
  context.fillStyle = blade;
  context.fillRect(x, y, w, h);
  if (texture) {
    context.globalAlpha = 0.42;
    context.globalCompositeOperation = "overlay";
    drawCoveredTexture(context, texture, x, y, w, h);
    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
  }
  const sheen = context.createLinearGradient(x, y, x, y + h * 0.55);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.28)");
  sheen.addColorStop(0.45, "rgba(176, 38, 255, 0.06)");
  sheen.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = sheen;
  context.fillRect(x, y, w, h);
  const step = BANNER_STUD_STEP * scale;
  const size = Math.max(1.6 * scale, 2);
  const inset = (step - size) / 2;
  context.fillStyle = PYR_CELL_STUD;
  context.globalAlpha = 0.32;
  const x0 = Math.floor(x / step) * step;
  const y0 = Math.floor(y / step) * step;
  for (let py = y0; py < y + h + step; py += step) {
    for (let px = x0; px < x + w + step; px += step) {
      context.beginPath();
      context.arc(px + inset + size / 2, py + inset + size / 2, size / 2, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();
};

const paintPyramidTeamFill = (
  context: CanvasRenderingContext2D,
  team: NbaTeam,
  logo: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  scale: number,
  look?: ComposerLook,
) => {
  const gradient = context.createLinearGradient(x, y, x + w, y + h);
  gradient.addColorStop(0, team.cellFrom);
  gradient.addColorStop(1, team.cellTo);
  context.fillStyle = gradient;
  context.fillRect(x, y, w, h);
  if (!logo) {
    return;
  }
  context.save();
  const inner = clipToInnerFrame(context, x, y, w, h, scale, look);
  const lift = everyTeamLogoBackdrop(team.id);
  context.filter =
    lift.brightness === 1 ? "none" : `brightness(${lift.brightness})`;
  context.globalAlpha = lift.alpha;
  drawCoveredLogo(context, logo, inner.x, inner.y, inner.w, inner.h, {
    cacheKey: `${team.logoSrc}-cover`,
  });
  context.filter = "none";
  if (lift.brightness > 1) {
    const veil = context.createRadialGradient(
      inner.x + inner.w * 0.5,
      inner.y + inner.h * 0.42,
      inner.w * 0.08,
      inner.x + inner.w * 0.5,
      inner.y + inner.h * 0.42,
      inner.w * 0.64,
    );
    veil.addColorStop(0, "rgba(247, 251, 255, 0.22)");
    veil.addColorStop(1, "rgba(247, 251, 255, 0)");
    context.globalAlpha = 1;
    context.globalCompositeOperation = "screen";
    context.fillStyle = veil;
    context.fillRect(inner.x, inner.y, inner.w, inner.h);
    context.globalCompositeOperation = "source-over";
  }
  context.restore();
};

const drawSlotPhoto = (
  context: CanvasRenderingContext2D,
  photo: HTMLImageElement,
  x: number,
  drawY: number,
  w: number,
  drawH: number,
  pan: PyramidSlot["pan"],
  photoGrade = false,
) => {
  const dest = coverPanDraw(
    photo.naturalWidth || photo.width,
    photo.naturalHeight || photo.height,
    x,
    drawY,
    w,
    drawH,
    pan.x,
    pan.y,
    photoZoom(pan),
  );
  const rotate = photoRotate(pan);
  context.save();
  context.filter = canvasGradeFilter(photoGrade);
  if (rotate) {
    context.translate(x + w / 2, drawY + drawH / 2);
    context.rotate((rotate * Math.PI) / 180);
    context.drawImage(
      photo,
      dest.dx - (x + w / 2),
      dest.dy - (drawY + drawH / 2),
      dest.dw,
      dest.dh,
    );
  } else {
    context.drawImage(photo, dest.dx, dest.dy, dest.dw, dest.dh);
  }
  context.restore();
  applyPhotoGrade(context, x, drawY, w, drawH, photoGrade);
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.naturalWidth > 0 ? image : null);
    image.onerror = () => resolve(null);
    image.src = src;
  });

const setLetterSpacing = (
  context: CanvasRenderingContext2D,
  tracking: number,
) => {
  const spaced = context as CanvasRenderingContext2D & { letterSpacing: string };
  if (typeof spaced.letterSpacing === "string") {
    spaced.letterSpacing = `${tracking}px`;
    return true;
  }
  return false;
};

const withShadow = (
  context: CanvasRenderingContext2D,
  scale: number,
  paint: () => void,
) => {
  context.save();
  context.shadowColor = "rgba(0, 0, 0, 0.82)";
  context.shadowOffsetX = Math.round(1.2 * scale);
  context.shadowOffsetY = Math.round(1.5 * scale);
  context.shadowBlur = 0;
  paint();
  context.restore();
};

export interface PyramidRenderInput {
  brand?: string;
  title: string;
  slots: PyramidSlot[];
  rows?: number;
  rowLabels?: string[];
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  showBa?: boolean;
  showNames?: boolean;
  showRankPip?: boolean;
  story?: boolean;
}

export const renderPyramidCanvas = async (
  input: PyramidRenderInput,
  scale = 2,
) => {
  const boardH = input.story ? STORY_DESIGN_HEIGHT : GRAPHIC_HEIGHT;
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
  await document.fonts
    ?.load(`900 ${PYR_TITLE_SIZE * scale}px ${POSTER_FONT}`)
    .catch(() => undefined);

  const fieldTexture = await loadImage(FIELD_TEXTURE_SRC);
  paintBoardField(context, fieldTexture, width, height);
  const s = scale;
  if (input.purpleFlair) {
    paintPurpleCornerBloom(context, width, height, s);
  }

  const title = pyramidTitle(input.title);
  const rowCount = input.rows ?? PYR_DEFAULT_ROWS;
  const slotCount = Math.min(input.slots.length, pyramidSlotCount(rowCount));
  const teamLogos = new Map<string, HTMLImageElement | null>();
  for (let index = 0; index < slotCount; index += 1) {
    const slot = input.slots[index]!;
    const rect = pyramidCellRect(index, rowCount, boardH);
    const x = rect.x * s;
    const y = rect.y * s;
    const w = rect.w * s;
    const h = rect.h * s;
    const team = getTeam(slot.teamId);
    if (team) {
      if (!teamLogos.has(team.logoSrc)) {
        teamLogos.set(team.logoSrc, await loadImage(team.logoSrc));
      }
      paintPyramidTeamFill(
        context,
        team,
        teamLogos.get(team.logoSrc) ?? null,
        x,
        y,
        w,
        h,
        s,
        input.look,
      );
    } else {
      paintPyramidCellFill(context, fieldTexture, x, y, w, h, s);
    }
    let photo: HTMLImageElement | null = null;
    if (slot?.photoSrc) {
      photo = slot.photoSrc.startsWith("data:")
        ? await loadImage(slot.photoSrc)
        : await loadCorsImage(slot.photoSrc);
    }
    context.save();
    context.beginPath();
    context.rect(x, y, w, h);
    context.clip();
    if (photo) {
      drawSlotPhoto(context, photo, x, y, w, h, slot.pan, input.photoGrade === true);
    }
    context.restore();
    paintCellFrame(context, x, y, w, h, input.look, s);
    if (input.showRankPip !== false) {
      const pip = 22 * s;
      const px = x + 8 * s;
      const py = y + 8 * s;
      const medal = index < 3;
      context.fillStyle = medal ? "#d4af37" : "rgba(0,0,0,0.72)";
      if (typeof context.roundRect === "function") {
        context.beginPath();
        context.roundRect(px, py, pip, pip, pip / 2);
        context.fill();
      } else {
        context.fillRect(px, py, pip, pip);
      }
      context.font = `900 ${12 * s}px ${POSTER_FONT}`;
      context.fillStyle = medal ? "#111" : "#fff";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(String(index + 1), px + pip / 2, py + pip / 2);
    }
  }

  if (input.showNames) {
    for (let index = 0; index < slotCount; index += 1) {
      const slot = input.slots[index]!;
      const name = formatComposerName(
        slot.firstName,
        slot.lastName,
        readComposerNameStyle(),
      );
      if (!name) {
        continue;
      }
      const rect = pyramidCellRect(index, rowCount, boardH);
      const x = rect.x * s;
      const y = rect.y * s;
      const w = rect.w * s;
      const h = rect.h * s;
      const fadeH = h * 0.42;
      const fade = context.createLinearGradient(0, y + h - fadeH, 0, y + h);
      fade.addColorStop(0, "rgba(0,0,0,0)");
      fade.addColorStop(0.45, "rgba(0,0,0,0.7)");
      fade.addColorStop(1, "rgba(0,0,0,0.94)");
      context.fillStyle = fade;
      context.fillRect(x, y + h - fadeH, w, fadeH);
      context.font = `900 ${13 * s}px ${POSTER_FONT}`;
      context.textAlign = "center";
      context.textBaseline = "bottom";
      context.fillStyle = "#fff";
      context.shadowColor = "rgba(0,0,0,0.88)";
      context.shadowOffsetX = s;
      context.shadowOffsetY = 1.1 * s;
      context.fillText(name.toUpperCase(), x + w / 2, y + h - 8 * s, w - 12 * s);
      context.shadowColor = "transparent";
    }
  }

  const labels = input.rowLabels ?? [];
  labels.forEach((label, row) => {
    const text = label.replace(/\s+/g, " ").trim().toUpperCase();
    if (!text) {
      return;
    }
    const first = pyramidCellRect((row * (row + 1)) / 2, rowCount, boardH);
    context.font = `900 ${18 * s}px ${POSTER_FONT}`;
    context.textAlign = "right";
    context.textBaseline = "middle";
    setLetterSpacing(context, 0.08 * 18 * s);
    context.fillStyle = "#fff";
    context.shadowColor = "rgba(0,0,0,0.85)";
    context.shadowOffsetX = s;
    context.shadowOffsetY = 1.2 * s;
    context.fillText(text, first.x * s - 10 * s, (first.y + first.h / 2) * s);
    context.shadowColor = "transparent";
    setLetterSpacing(context, 0);
  });

  const brand = standingsBrandLabel(input.brand ?? DEFAULT_BRAND);
  withShadow(context, s, () => {
    context.font = `900 ${PYR_BRAND_SIZE * s}px ${POSTER_FONT}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    setLetterSpacing(context, PYR_BRAND_TRACK * PYR_BRAND_SIZE * s);
    context.fillStyle = "#fff";
    context.fillText(brand, width / 2, (PYR_BRAND_Y + PYR_BRAND_H / 2) * s);
    setLetterSpacing(context, 0);
  });

  context.textAlign = "center";
  context.textBaseline = "middle";
  const plate = pyramidTitlePlate(GRAPHIC_WIDTH);
  const plateX = plate.x * s;
  const plateW = plate.w * s;
  const plateY = plate.y * s;
  const plateH = plate.h * s;
  drawBannerInterior(context, plateX, plateY, plateW, plateH, s, () => {
    context.beginPath();
    context.rect(plateX, plateY, plateW, plateH);
  });
  paintCellFrame(context, plateX, plateY, plateW, plateH, input.look, s);
  if (input.purpleFlair) {
    paintPurplePlateEdge(context, plateX, plateY, plateW, plateH, s);
  }
  withShadow(context, s, () => {
    context.fillStyle = "#fff";
    context.font = `900 ${PYR_TITLE_SIZE * s}px ${POSTER_FONT}`;
    setLetterSpacing(context, PYR_TITLE_TRACK * PYR_TITLE_SIZE * s);
    context.fillText(title, width / 2, plateY + plateH / 2, plateW - 44 * s);
    setLetterSpacing(context, 0);
  });

  if (input.showBa !== false) {
    const ba = await loadImage("/ba-logo-circled.png");
    if (ba) {
      const size = PYR_BA_SIZE * s;
      const inset = PYR_BA_INSET * s;
      if (input.purpleFlair) {
        paintPurpleBaGlow(context, width - inset - size, inset, size);
      }
      context.drawImage(ba, width - inset - size, inset, size, size);
    }
  }

  return canvas;
};
