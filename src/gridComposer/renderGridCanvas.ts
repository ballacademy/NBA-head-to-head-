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
  COMPOSER_BA_INSET,
  COMPOSER_BA_SIZE,
} from "../instagramComposer/composerBaMark";
import {
  formatComposerPersonName,
  readComposerNameStyle,
} from "../instagramComposer/composerNameStyle";
import { paintNameFadeRect } from "../instagramComposer/drawPlayerNameFade";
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
  gridBoardHeight,
  gridCellRect,
  gridHeaderStack,
  gridPlacements,
  GRAPHIC_WIDTH,
} from "./gridLayout";
import { GRID_BRAND_DEFAULT, GRID_STAT_LABEL, type GridDraft } from "./gridState";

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
  const stack = gridHeaderStack(input);
  if (stack.brand) {
    context.save();
    context.font = `900 ${26 * s}px ${POSTER_FONT}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    setTracking(context, 0.18 * 26 * s);
    context.fillStyle = "#fff";
    context.shadowColor = "rgba(0,0,0,0.82)";
    context.shadowBlur = 0;
    context.shadowOffsetX = 1 * s;
    context.shadowOffsetY = 1.2 * s;
    context.fillText(
      (input.brand.trim() || GRID_BRAND_DEFAULT).toUpperCase(),
      width / 2,
      (stack.brand.y + stack.brand.h / 2) * s,
      stack.brand.w * s,
    );
    context.shadowOffsetX = 0;
    context.shadowOffsetY = 0;
    setTracking(context, 0);
    context.restore();
  }
  if (stack.kicker) {
    context.save();
    context.fillStyle = GOLD;
    context.font = `900 ${18 * s}px ${POSTER_FONT}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    setTracking(context, 5 * s);
    context.fillText(
      (input.kicker || "KICKER").toUpperCase(),
      width / 2,
      (stack.kicker.y + stack.kicker.h / 2) * s,
    );
    setTracking(context, 0);
    context.restore();
  }
  if (stack.title) {
    const plateY = stack.title.y * s;
    const plateH = stack.title.h * s;
    const plateX = stack.title.x * s;
    const plateW = stack.title.w * s;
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
      context.fillText(
        (cell?.rankLabel?.trim() || String(place.index + 1)).toUpperCase(),
        x + 28 * s,
        y + 28 * s,
      );
    }
    const name = cell?.nameLabel?.trim()
      ? cell.nameLabel
      : player
        ? formatComposerPersonName(player.name, nameStyle)
        : "";
    const extraLines = (cell?.lines ?? []).filter((line) => line.trim());
    if (input.showNames && (name || extraLines.length)) {
      const hasStat = Boolean(input.showStats && (cell?.statValue || cell?.playerId));
      const pad = 12 * s;
      const accentW = input.showTeamColor && team ? 4 * s : 0;
      const logoSize = 34 * s;
      const showLogo = Boolean(input.showLogos && team);
      const textX =
        x +
        pad +
        accentW +
        (accentW ? 8 * s : 0) +
        (showLogo ? logoSize + 8 * s : 0);
      const textMax = Math.max(24 * s, x + w - pad - textX);
      const lineH = 18 * s;
      const nameH = name ? 22 * s : 0;
      const stackH = nameH + extraLines.length * lineH + 8 * s;
      const baseY = y + h - (hasStat ? 42 : 14) * s;
      const fadeH = Math.min(h * 0.55, Math.max(148 * s, stackH + 72 * s));
      paintNameFadeRect(context, x, y + h - fadeH, w, fadeH);
      if (input.showTeamColor && team && player) {
        const wash = getTeamColors(player.team).primary;
        const tint = context.createLinearGradient(x, y + h - fadeH, x, y + h);
        tint.addColorStop(0, `${wash}00`);
        tint.addColorStop(1, `${wash}6e`);
        context.fillStyle = tint;
        context.fillRect(x, y + h - fadeH, w, fadeH);
      }
      if (accentW) {
        context.fillStyle = getTeamColors(player!.team).primary;
        context.fillRect(x + pad, baseY - stackH, accentW, stackH);
      }
      if (showLogo && team) {
        const logo = await loadCorsImage(team.logoSrc);
        if (logo) {
          const logoX = x + pad + accentW + (accentW ? 8 * s : 0);
          const logoY = baseY - nameH - (logoSize - nameH) / 2;
          context.drawImage(logo, logoX, logoY, logoSize, logoSize);
        }
      }
      let textY = baseY;
      context.textAlign = "left";
      context.textBaseline = "bottom";
      context.lineJoin = "round";
      context.miterLimit = 2;
      context.strokeStyle = "rgba(0,0,0,0.88)";
      context.shadowColor = "rgba(0,0,0,0.92)";
      context.shadowBlur = 0;
      context.shadowOffsetX = 1 * s;
      context.shadowOffsetY = 1.2 * s;
      const paintCaption = (value: string, size: number, fill: string) => {
        context.lineWidth = Math.max(2 * s, size * 0.14);
        context.strokeText(value, textX, textY, textMax);
        context.fillStyle = fill;
        context.fillText(value, textX, textY, textMax);
      };
      context.font = `900 ${14 * s}px ${POSTER_FONT}`;
      setTracking(context, 0.08 * 14 * s);
      for (let index = extraLines.length - 1; index >= 0; index -= 1) {
        paintCaption(extraLines[index]!.toUpperCase(), 14 * s, "rgba(255,255,255,0.92)");
        textY -= lineH;
      }
      setTracking(context, 0);
      if (name) {
        context.font = `900 ${22 * s}px ${POSTER_FONT}`;
        setTracking(context, 1 * s);
        paintCaption(name.toUpperCase(), 22 * s, "#fff");
        setTracking(context, 0);
      }
      context.shadowOffsetX = 0;
      context.shadowOffsetY = 0;
    }
    if (input.showStats && cell?.statValue) {
      context.fillStyle = GOLD;
      context.font = `900 ${28 * s}px ${POSTER_FONT}`;
      context.textAlign = "right";
      context.textBaseline = "bottom";
      context.fillText(
        `${cell.statValue}  ${(cell.statLabel?.trim() || GRID_STAT_LABEL[input.statKey]).toUpperCase()}`,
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
      const size = COMPOSER_BA_SIZE * s;
      const pad = COMPOSER_BA_INSET * s;
      const corner = readComposerBaCorner();
      const bx = corner === "top-left" ? pad : width - pad - size;
      const by = corner === "bottom-right" ? height - pad - size : pad;
      if (input.purpleFlair) {
        paintPurpleBaGlow(context, bx, by, size);
      }
      context.drawImage(ba, bx, by, size, size);
    }
  }
  return canvas;
};
