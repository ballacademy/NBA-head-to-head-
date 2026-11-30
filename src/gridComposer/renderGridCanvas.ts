import {
  paintCellFrame,
  paintPurpleBaGlow,
  paintPurpleCornerBloom,
  paintPurpleInnerHairline,
  paintPurplePlateEdge,
  type ComposerLook,
} from "../instagramComposer/composerLook";
import { readComposerBaCorner } from "../instagramComposer/composerBaCorner";
import {
  formatComposerPersonName,
  readComposerNameStyle,
} from "../instagramComposer/composerNameStyle";
import { splitBalancedTitle } from "../instagramComposer/titleLayout";
import { loadCorsImage } from "../lib/playerHeadshots";
import { getTeamColors } from "../lib/teamColors";
import {
  paintLeaderPhoto,
  setTracking,
} from "../leaderboardComposer/leaderboardPaint";
import {
  FIELD_TEXTURE_SRC,
  paintBoardField,
} from "../standingsComposer/headerTexture";
import { getTeam } from "../standingsComposer/teams";
import { getPlayer } from "../tierListComposer/nbaActivePlayers";
import {
  GRID_PAD,
  gridBoardHeight,
  gridCellRect,
  gridHeaderHeight,
  gridPlacements,
  GRAPHIC_WIDTH,
} from "./gridLayout";
import { GRID_STAT_LABEL, type GridDraft } from "./gridState";

export type GridRenderInput = GridDraft & {
  look?: ComposerLook;
  purpleFlair?: boolean;
  photoGrade?: boolean;
  story?: boolean;
  square?: boolean;
};

const POSTER_FONT = "Montserrat, ui-sans-serif, system-ui, sans-serif";
const GOLD = "#d4af37";

const loadImage = (src: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.naturalWidth > 0 ? image : null);
    image.onerror = () => resolve(null);
    image.src = src;
  });

export const renderGridCanvas = async (input: GridRenderInput, scale = 2) => {
  const story = Boolean(input.story);
  const square = Boolean(input.square);
  const boardH = gridBoardHeight(story, square);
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
  const field = await loadImage(FIELD_TEXTURE_SRC);
  paintBoardField(context, field, width, height);
  if (input.purpleFlair) {
    paintPurpleCornerBloom(context, width, height, s);
  }
  const nameStyle = readComposerNameStyle();
  const look = input.look ?? "white";
  const headerH = gridHeaderHeight(input);
  if (input.showKicker) {
    context.save();
    context.fillStyle = GOLD;
    context.font = `900 ${18 * s}px ${POSTER_FONT}`;
    context.textAlign = "center";
    context.textBaseline = "top";
    setTracking(context, 5 * s);
    context.fillText(
      (input.kicker || "KICKER").toUpperCase(),
      width / 2,
      (GRID_PAD / 2) * s,
    );
    setTracking(context, 0);
    context.restore();
  }
  if (input.showTitle) {
    const plateY =
      (input.showKicker ? GRID_PAD + 22 : GRID_PAD / 2) * s;
    const plateH =
      (headerH - (input.showKicker ? GRID_PAD + 22 : GRID_PAD / 2) - 8) * s;
    const plateX = GRID_PAD * s;
    const plateW = width - GRID_PAD * 2 * s;
    const plateFill = context.createLinearGradient(
      plateX,
      plateY,
      plateX,
      plateY + plateH,
    );
    plateFill.addColorStop(0, "#2a2416");
    plateFill.addColorStop(1, "#1a160e");
    context.save();
    context.fillStyle = plateFill;
    context.strokeStyle = GOLD;
    context.lineWidth = 2 * s;
    context.fillRect(plateX, plateY, plateW, plateH);
    context.strokeRect(plateX, plateY, plateW, plateH);
    context.restore();
    if (input.purpleFlair) {
      paintPurplePlateEdge(context, plateX, plateY, plateW, plateH, s);
    }
    const lines = splitBalancedTitle(input.title || "TITLE");
    context.save();
    context.fillStyle = GOLD;
    context.font = `900 ${54 * s}px ${POSTER_FONT}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    setTracking(context, 2 * s);
    const lineH = plateH / Math.max(1, lines.length + 0.2);
    lines.forEach((line, index) => {
      context.fillText(
        line.toUpperCase(),
        width / 2,
        plateY + lineH * (index + 0.6),
        plateW - 36 * s,
      );
    });
    setTracking(context, 0);
    context.restore();
  }
  const placements = gridPlacements(input);
  for (const place of placements) {
    const cell = input.cells[place.index];
    const rect = gridCellRect(input, place, story, square);
    const x = rect.x * s;
    const y = rect.y * s;
    const w = rect.w * s;
    const h = rect.h * s;
    const player = getPlayer(cell?.playerId);
    const team = player ? getTeam(player.team) : null;
    context.save();
    context.beginPath();
    context.rect(x, y, w, h);
    context.clip();
    context.fillStyle = "#101010";
    context.fillRect(x, y, w, h);
    if (input.showTeamColor && player) {
      const wash = getTeamColors(player.team).primary;
      const gradient = context.createLinearGradient(x, y, x, y + h);
      gradient.addColorStop(0, `${wash}44`);
      gradient.addColorStop(0.45, "#00000000");
      gradient.addColorStop(1, `${wash}99`);
      context.fillStyle = gradient;
      context.fillRect(x, y, w, h);
    }
    if (input.showLogos && team) {
      const logo = await loadCorsImage(team.logoSrc);
      if (logo) {
        context.globalAlpha = 0.22;
        const pad = Math.min(w, h) * 0.1;
        context.drawImage(logo, x + pad, y + pad, w - pad * 2, h - pad * 2);
        context.globalAlpha = 1;
      }
    }
    if (cell?.photoSrc) {
      await paintLeaderPhoto(
        context,
        cell.photoSrc,
        cell.pan,
        x,
        y,
        w,
        h,
        input.photoGrade,
      );
    }
    if (input.showRanks) {
      context.fillStyle = GOLD;
      context.beginPath();
      context.arc(x + 28 * s, y + 28 * s, 18 * s, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#111";
      context.font = `900 ${18 * s}px ${POSTER_FONT}`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(String(place.index + 1), x + 28 * s, y + 28 * s);
    }
    if (input.showNames && player) {
      context.fillStyle = "#fff";
      context.font = `900 ${22 * s}px ${POSTER_FONT}`;
      context.textAlign = "left";
      context.textBaseline = "bottom";
      context.shadowColor = "#000";
      context.shadowBlur = 8 * s;
      setTracking(context, 1 * s);
      context.fillText(
        formatComposerPersonName(player.name, nameStyle).toUpperCase(),
        x + 12 * s,
        y + h - 36 * s,
        w - 24 * s,
      );
      setTracking(context, 0);
      context.shadowBlur = 0;
    }
    if (input.showStats && cell?.statValue) {
      context.fillStyle = GOLD;
      context.font = `900 ${28 * s}px ${POSTER_FONT}`;
      context.textAlign = "right";
      context.textBaseline = "bottom";
      context.fillText(
        `${cell.statValue}  ${GRID_STAT_LABEL[input.statKey]}`,
        x + w - 12 * s,
        y + h - 10 * s,
      );
    }
    context.restore();
    paintCellFrame(context, x, y, w, h, look, s);
    if (input.purpleFlair) {
      paintPurpleInnerHairline(context, x, y, w, h, s, look);
    }
  }
  if (input.showBa !== false) {
    const ba = await loadImage("/ba-logo-circled.png");
    if (ba) {
      const size = 72 * s;
      const pad = 42 * s;
      const corner = readComposerBaCorner();
      const bx = corner === "top-left" ? 22 * s : width - pad - size;
      const by = corner === "bottom-right" ? height - 22 * s - size : pad;
      if (input.purpleFlair) {
        paintPurpleBaGlow(context, bx, by, size);
      }
      context.drawImage(ba, bx, by, size, size);
    }
  }
  return canvas;
};
