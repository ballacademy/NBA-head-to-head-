import { useEffect, useState } from "react";
import { loadCorsImage } from "../lib/playerHeadshots";

export const COACH_STAMP_URL = /\/coaches\/65\//i;
/** RGB distance below this is studio backdrop (grey or Mazzulla-blue). */
export const STAMP_STUDIO_THRESH = 44;
/** Soften JPEG ringing on the silhouette edge. */
export const STAMP_STUDIO_FEATHER = 16;

export const isCoachStampUrl = (url: string | null | undefined) =>
  Boolean(url && COACH_STAMP_URL.test(url));

const colorDist = (
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number,
) => Math.hypot(r1 - r2, g1 - g2, b1 - b2);

/** Median packed RGB of the top edge plus the upper side rails. */
export const sampleStudioRgb = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
): [number, number, number] => {
  const samples: number[] = [];
  const push = (offset: number) => {
    samples.push(
      ((data[offset] ?? 0) << 16) |
        ((data[offset + 1] ?? 0) << 8) |
        (data[offset + 2] ?? 0),
    );
  };
  for (let y = 0; y < Math.min(2, height); y += 1) {
    for (let x = 0; x < width; x += 1) {
      push((y * width + x) * 4);
    }
  }
  const top = Math.floor(height * 0.35);
  for (let y = 0; y < top; y += 1) {
    for (let x = 0; x < Math.min(2, width); x += 1) {
      push((y * width + x) * 4);
      push((y * width + (width - 1 - x)) * 4);
    }
  }
  samples.sort((a, b) => a - b);
  const mid = samples[Math.floor(samples.length / 2)] ?? 0xd0d0d0;
  return [(mid >> 16) & 255, (mid >> 8) & 255, mid & 255];
};

/**
 * Punch the connected studio backdrop out of an ESPN 65×90 coach stamp so a
 * team logo can sit behind the face. Mutates `data` in place.
 */
export const knockoutStampPixels = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
  thresh = STAMP_STUDIO_THRESH,
  feather = STAMP_STUDIO_FEATHER,
) => {
  if (width < 1 || height < 1) {
    return;
  }
  const [sr, sg, sb] = sampleStudioRgb(data, width, height);
  const count = width * height;
  const visited = new Uint8Array(count);
  const keyed = new Uint8Array(count);
  const queue = new Int32Array(count);
  let qHead = 0;
  let qTail = 0;

  const isStudio = (index: number) => {
    const offset = index * 4;
    return (
      colorDist(
        data[offset] ?? 0,
        data[offset + 1] ?? 0,
        data[offset + 2] ?? 0,
        sr,
        sg,
        sb,
      ) < thresh
    );
  };

  const seed = (index: number) => {
    if (visited[index] || !isStudio(index)) {
      return;
    }
    visited[index] = 1;
    queue[qTail] = index;
    qTail += 1;
  };

  for (let x = 0; x < width; x += 1) {
    seed(x);
    seed((height - 1) * width + x);
  }
  for (let y = 0; y < height; y += 1) {
    seed(y * width);
    seed(y * width + (width - 1));
  }

  while (qHead < qTail) {
    const index = queue[qHead]!;
    qHead += 1;
    keyed[index] = 1;
    const x = index % width;
    const y = (index - x) / width;
    if (x > 0) {
      seed(index - 1);
    }
    if (x + 1 < width) {
      seed(index + 1);
    }
    if (y > 0) {
      seed(index - width);
    }
    if (y + 1 < height) {
      seed(index + width);
    }
  }

  const dilated = new Uint8Array(count);
  for (let index = 0; index < count; index += 1) {
    if (!keyed[index]) {
      continue;
    }
    dilated[index] = 1;
    const x = index % width;
    const y = (index - x) / width;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) {
          continue;
        }
        dilated[ny * width + nx] = 1;
      }
    }
  }

  for (let index = 0; index < count; index += 1) {
    if (!dilated[index]) {
      continue;
    }
    const offset = index * 4;
    const dist = colorDist(
      data[offset] ?? 0,
      data[offset + 1] ?? 0,
      data[offset + 2] ?? 0,
      sr,
      sg,
      sb,
    );
    if (dist < thresh) {
      data[offset + 3] = 0;
    } else if (dist < thresh + feather) {
      const alpha = data[offset + 3] ?? 0;
      data[offset + 3] = Math.round((alpha * (dist - thresh)) / feather);
    }
  }
};

export const knockoutCoachStampImage = (
  image: CanvasImageSource & {
    width?: number;
    height?: number;
    naturalWidth?: number;
    naturalHeight?: number;
  },
): HTMLCanvasElement => {
  const width = image.naturalWidth || image.width || 0;
  const height = image.naturalHeight || image.height || 0;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || width < 1 || height < 1) {
    return canvas;
  }
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, width, height);
  knockoutStampPixels(pixels.data, width, height);
  context.putImageData(pixels, 0, 0);
  return canvas;
};

/** ESPN 65×90 JPG → keyed PNG data URL for preview (matches canvas knockout). */
export const useCoachStampPhoto = (src: string | null | undefined) => {
  const [out, setOut] = useState<string | null>(src ?? null);

  useEffect(() => {
    if (!src || !isCoachStampUrl(src)) {
      setOut(src ?? null);
      return;
    }
    let cancelled = false;
    void loadCorsImage(src).then((image) => {
      if (cancelled || !image) {
        return;
      }
      try {
        setOut(knockoutCoachStampImage(image).toDataURL("image/png"));
      } catch {
        // Tainted canvas — leave the ESPN jpg in place.
      }
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return out;
};
