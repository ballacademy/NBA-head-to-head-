import {
  COMPOSER_BA_INSET,
  COMPOSER_BA_SIZE,
} from "../instagramComposer/composerBaMark";
import {
  clipToInnerFrame,
  paintCellFrame,
  paintPurpleBaGlow,
  paintPurpleCornerBloom,
  paintPurpleInnerHairline,
  paintPurplePlateEdge,
  type ComposerLook,
} from "../instagramComposer/composerLook";
import {
  formatComposerPersonName,
  readComposerNameStyle,
} from "../instagramComposer/composerNameStyle";
import { normalizeComposerTitle } from "../instagramComposer/titleLayout";
import {
  FIELD_TEXTURE_SRC,
  drawBannerInterior,
  paintBoardField,
} from "../standingsComposer/headerTexture";
import { drawCenteredLogo } from "../standingsComposer/logoDraw";
import { canvasToPngBlob } from "../standingsComposer/renderStandingsCanvas";
import { STORY_DESIGN_HEIGHT } from "../standingsComposer/rankingState";
import { loadCorsImage } from "../lib/playerHeadshots";
import { getTeam } from "../standingsComposer/teams";
import { drawCoverHeadshot } from "../tierListComposer/PlayerHeadshot";
import {
  GRAPHIC_HEIGHT,
  GRAPHIC_WIDTH,
  PLB_ALT_FILL,
  PLB_GAP,
  PLB_HAIRLINE,
  PLB_INK,
  PLB_LIST_INSET,
  PLB_PAD_BOTTOM,
  PLB_PAD_TOP,
  PLB_PAD_X,
  PLB_PIP_BAR_H,
  PLB_PIP_BAR_W,
  PLB_COL_GAP,
  PLB_HEAD_SIZE,
  PLB_HEAD_W,
  PLB_PIP_SIZE,
  PLB_PIP_W,
  PLB_HEAD_RING,
  PLB_META_SIZE,
  PLB_RANK_W,
  PLB_WINS_W,
  PLB_ROW_H,
  PLB_ROW_SIZE,
  PLB_ROW_TRACK,
  PLB_STROKE,
  PLB_TITLE_H,
  PLB_TITLE_PAD,
  PLB_TITLE_SIZE,
  PLB_TITLE_TRACK,
  PLB_YELLOW,
  leaderboardBlankCount,
  leaderboardRowH,
  PLB_SWIPE_CHEV,
  PLB_SWIPE_INSET,
  PLB_SWIPE_LABEL,
  PLB_SWIPE_SIZE,
  PLB_SWIPE_STROKE,
} from "./potdLeaderboardLayout";
import {
  DEFAULT_POTD_LEADERBOARD_TITLE,
  isPotdPairName,
  LEADERBOARD_MEDALS,
  medalForRank,
  packLeaderboardPages,
  type LeaderboardEntry,
} from "./potdLeaderboardState";

export { canvasToPngBlob };

const POSTER_FONT = "Montserrat, ui-sans-serif, system-ui, sans-serif";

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

const strokeFillText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fill: string,
  stroke: string,
  strokeWidth: number,
) => {
  context.lineJoin = "round";
  context.miterLimit = 2;
  if (strokeWidth > 0) {
    context.strokeStyle = stroke;
    context.lineWidth = strokeWidth;
    context.strokeText(text, x, y);
  }
  context.fillStyle = fill;
  context.fillText(text, x, y);
};

const paintSwipeCue = (
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  scale: number,
) => {
  const s = scale;
  const size = PLB_SWIPE_SIZE * s;
  const cx = width - PLB_SWIPE_INSET * s - size / 2;
  const cy = height - PLB_SWIPE_INSET * s - size / 2;
  const ink = PLB_YELLOW;
  const label = PLB_SWIPE_LABEL * s;
  const arm = (PLB_SWIPE_CHEV / 2) * s;
  context.save();
  context.font = `900 ${label}px ${POSTER_FONT}`;
  context.textAlign = "center";
  context.textBaseline = "bottom";
  setLetterSpacing(context, 0.22 * label);
  context.fillStyle = ink;
  context.fillText("SWIPE", cx, cy - size / 2 - 6 * s);
  setLetterSpacing(context, 0);
  context.beginPath();
  context.arc(cx, cy, size / 2, 0, Math.PI * 2);
  context.fillStyle = "rgba(0, 0, 0, 0.42)";
  context.fill();
  context.lineWidth = 2.4 * s;
  context.strokeStyle = ink;
  context.stroke();
  context.translate(cx + 2 * s, cy);
  context.rotate(Math.PI / 4);
  context.strokeStyle = ink;
  context.lineWidth = PLB_SWIPE_STROKE * s;
  context.beginPath();
  context.moveTo(-arm, -arm);
  context.lineTo(arm, -arm);
  context.lineTo(arm, arm);
  context.stroke();
  context.restore();
};

const paintStuddedBox = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  scale: number,
) => {
  drawBannerInterior(context, x, y, w, h, scale, () => {
    context.beginPath();
    context.rect(x, y, w, h);
  });
};

export interface PotdLeaderboardRenderInput {
  title: string;
  entries: LeaderboardEntry[];
  look?: ComposerLook;
  purpleFlair?: boolean;
  showBa?: boolean;
  showPips?: boolean;
  potdKeys?: string[];
  story?: boolean;
  pageIndex?: number;
}

export const renderPotdLeaderboardCanvas = async (
  input: PotdLeaderboardRenderInput,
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
    ?.load(`900 ${PLB_TITLE_SIZE * scale}px ${POSTER_FONT}`)
    .catch(() => undefined);

  const fieldTexture = await loadImage(FIELD_TEXTURE_SRC);
  paintBoardField(context, fieldTexture, width, height);
  const s = scale;
  if (input.purpleFlair) {
    paintPurpleCornerBloom(context, width, height, s);
  }
  const titleX = PLB_PAD_X * s;
  const titleY = PLB_PAD_TOP * s;
  const titleW = width - titleX * 2;
  const titleH = PLB_TITLE_H * s;
  const listY = titleY + titleH + PLB_GAP * s;
  const listX = titleX;
  const listW = titleW;
  const listH = height - listY - PLB_PAD_BOTTOM * s;
  const stroke = PLB_STROKE * s;
  const showPips = input.showPips !== false;
  const potdKeys = input.potdKeys ?? [];

  paintStuddedBox(context, titleX, titleY, titleW, titleH, s);
  paintCellFrame(context, titleX, titleY, titleW, titleH, input.look, s);
  if (input.purpleFlair) {
    paintPurplePlateEdge(context, titleX, titleY, titleW, titleH, s);
  }

  const title = normalizeComposerTitle(
    input.title,
    DEFAULT_POTD_LEADERBOARD_TITLE,
  );
  context.save();
  const titleInner = clipToInnerFrame(
    context,
    titleX,
    titleY,
    titleW,
    titleH,
    s,
    input.look,
  );
  const titlePad = PLB_TITLE_PAD * s;
  context.beginPath();
  context.rect(
    titleInner.x + titlePad,
    titleInner.y + titlePad,
    titleInner.w - titlePad * 2,
    titleInner.h - titlePad * 2,
  );
  context.clip();
  context.font = `900 ${PLB_TITLE_SIZE * s}px ${POSTER_FONT}`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  setLetterSpacing(context, PLB_TITLE_TRACK * PLB_TITLE_SIZE * s);
  strokeFillText(
    context,
    title,
    titleX + titleW / 2,
    titleY + titleH / 2,
    PLB_YELLOW,
    PLB_INK,
    5 * s,
  );
  setLetterSpacing(context, 0);
  context.restore();

  paintStuddedBox(context, listX, listY, listW, listH, s);
  if (input.look !== "none") {
    context.strokeStyle = PLB_YELLOW;
    context.lineWidth = stroke;
    context.strokeRect(
      listX + stroke / 2,
      listY + stroke / 2,
      listW - stroke,
      listH - stroke,
    );
  }
  if (input.purpleFlair) {
    paintPurpleInnerHairline(context, listX, listY, listW, listH, s, input.look);
  }

  const pages = packLeaderboardPages(input.entries);
  const pageCount = Math.max(1, pages.length);
  const pageIndex = Math.min(
    Math.max(0, input.pageIndex ?? 0),
    pageCount - 1,
  );
  const pageRows = pages[pageIndex] ?? [];
  const blanks = leaderboardBlankCount(pageRows, boardH);
  const inset = PLB_LIST_INSET * s;
  const innerX = listX + inset;
  const innerW = listW - inset * 2;
  const innerY = listY + 18 * s;
  const gap = PLB_COL_GAP * s;
  const pipCol = showPips ? PLB_PIP_W * s : 0;
  const headCol = PLB_HEAD_W * s;
  const rankW = PLB_RANK_W * s;
  const winsW = PLB_WINS_W * s;
  const colGaps = (showPips ? 4 : 3) * gap;
  const nameW = Math.max(
    0,
    innerW - rankW - headCol - pipCol - winsW - colGaps,
  );
  const rankX = innerX;
  const nameX = rankX + rankW + gap;
  const headColX = nameX + nameW + gap;
  const pipColX = headColX + headCol + gap;
  const logos = new Map<string, HTMLImageElement>();
  const heads = new Map<string, HTMLImageElement>();
  if (showPips) {
    const ids = [
      ...new Set(pageRows.map((entry) => entry.teamId).filter(Boolean)),
    ] as string[];
    await Promise.all(
      ids.map(async (id) => {
        const team = getTeam(id);
        if (!team) {
          return;
        }
        const image = await loadImage(team.logoSrc);
        if (image) {
          logos.set(id, image);
        }
      }),
    );
  }
  await Promise.all(
    pageRows.map(async (entry) => {
      if (!entry.headshotUrl || heads.has(entry.headshotUrl)) {
        return;
      }
      const image = await loadCorsImage(entry.headshotUrl);
      if (image) {
        heads.set(entry.headshotUrl, image);
      }
    }),
  );

  const paintHairlineRow = (top: number, rowH: number, index: number) => {
    if (index % 2 === 1) {
      context.fillStyle = PLB_ALT_FILL;
      context.fillRect(innerX, top, innerW, rowH);
    }
    context.strokeStyle = PLB_HAIRLINE;
    context.lineWidth = Math.max(1, s * 0.5);
    context.beginPath();
    context.moveTo(innerX, top + rowH);
    context.lineTo(innerX + innerW, top + rowH);
    context.stroke();
  };

  let cursorY = innerY;
  pageRows.forEach((entry, index) => {
    const rowH = leaderboardRowH(entry.displayLines.length > 1) * s;
    const top = cursorY;
    cursorY += rowH;
    const y = top + rowH / 2;
    paintHairlineRow(top, rowH, index);

    const size = PLB_ROW_SIZE * entry.nameScale * s;
    const meta = PLB_META_SIZE * s;
    context.textBaseline = "middle";
    const medal = medalForRank(entry.rank);
    context.fillStyle = medal ? LEADERBOARD_MEDALS[medal] : PLB_YELLOW;
    context.textAlign = "left";
    context.font = `900 ${meta}px ${POSTER_FONT}`;
    setLetterSpacing(context, PLB_ROW_TRACK * meta);
    context.fillText(entry.rankLabel, rankX, y);
    context.fillStyle = PLB_YELLOW;
    context.font = `900 ${size}px ${POSTER_FONT}`;
    setLetterSpacing(context, PLB_ROW_TRACK * size);
    const nameStyle = readComposerNameStyle();
    const styledName = formatComposerPersonName(entry.name, nameStyle).toUpperCase();
    const lines =
      nameStyle === "full" ? entry.displayLines.filter(Boolean) : [];
    if (lines.length > 1) {
      const step = size * 0.95;
      lines.forEach((line, lineIndex) => {
        context.fillText(
          line,
          nameX,
          y - step / 2 + lineIndex * step,
        );
      });
    } else {
      context.fillText(
        styledName || entry.displayName || entry.name.toUpperCase(),
        nameX,
        y,
      );
    }

    const headSize = Math.min(PLB_HEAD_SIZE * s, rowH - 10 * s);
    const headX = headColX + (headCol - headSize) / 2;
    const headY = y - headSize / 2;
    const head = entry.headshotUrl ? heads.get(entry.headshotUrl) : undefined;
    if (head) {
      const cx = headX + headSize / 2;
      context.save();
      context.beginPath();
      context.arc(cx, y, headSize / 2, 0, Math.PI * 2);
      context.clip();
      drawCoverHeadshot(context, head, headX, headY, headSize, headSize, {
        silhouette: false,
      });
      context.restore();
      if (isPotdPairName(entry.name, potdKeys)) {
        const ring = PLB_HEAD_RING * s;
        context.beginPath();
        context.arc(cx, y, Math.max(1, headSize / 2 - ring / 2), 0, Math.PI * 2);
        context.strokeStyle = PLB_YELLOW;
        context.lineWidth = ring;
        context.stroke();
      }
    }

    if (showPips) {
      const pipSize = Math.min(PLB_PIP_SIZE * s, rowH - 8 * s);
      const pipX = pipColX + (pipCol - pipSize) / 2;
      const pipY = y - pipSize / 2;
      const logo = entry.teamId ? logos.get(entry.teamId) : undefined;
      if (logo) {
        context.save();
        context.beginPath();
        context.rect(pipX, pipY, pipSize, pipSize);
        context.clip();
        drawCenteredLogo(context, logo, pipX, pipY, pipSize, pipSize, {
          fitX: 0.88,
          fitY: 0.88,
          cacheKey: entry.teamId ?? undefined,
          shadow: 0,
        });
        context.restore();
      } else {
        const barW = PLB_PIP_BAR_W * s;
        const barH = Math.min(PLB_PIP_BAR_H * s, rowH - 12 * s);
        const team = entry.teamId ? getTeam(entry.teamId) : null;
        context.fillStyle = team?.cellFrom ?? "rgba(245, 196, 0, 0.55)";
        context.fillRect(
          pipColX + (pipCol - barW) / 2,
          y - barH / 2,
          barW,
          barH,
        );
      }
    }

    context.font = `900 ${meta}px ${POSTER_FONT}`;
    setLetterSpacing(context, PLB_ROW_TRACK * meta);
    context.textAlign = "right";
    context.fillText(entry.winsLabel, innerX + innerW - 4 * s, y);
    setLetterSpacing(context, 0);
  });

  for (let index = 0; index < blanks; index += 1) {
    const rowH = PLB_ROW_H * s;
    paintHairlineRow(cursorY, rowH, pageRows.length + index);
    cursorY += rowH;
  }

  if (pageCount > 1 && pageIndex < pageCount - 1) {
    paintSwipeCue(context, width, height, s);
  }

  if (input.showBa) {
    const ba = await loadImage("/ba-logo-circled.png");
    if (ba) {
      const size = COMPOSER_BA_SIZE * s;
      const inset = COMPOSER_BA_INSET * s;
      if (input.purpleFlair) {
        paintPurpleBaGlow(context, width - inset - size, inset, size);
      }
      context.drawImage(ba, width - inset - size, inset, size, size);
    }
  }

  return canvas;
};
