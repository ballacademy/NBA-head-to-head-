import { describe, expect, it } from "vitest";
import { getPlayer } from "../tierListComposer/nbaActivePlayers";
import { NBA_CURRENT_COACHES } from "./nbaCoaches";
import {
  isCoachStampUrl,
  knockoutStampPixels,
  sampleStudioRgb,
  STAMP_STUDIO_THRESH,
} from "./coachStamp";

const pack = (
  width: number,
  height: number,
  fill: [number, number, number, number],
  face?: {
    x: number;
    y: number;
    w: number;
    h: number;
    color: [number, number, number, number];
  },
) => {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    data.set(fill, i * 4);
  }
  if (face) {
    for (let y = face.y; y < face.y + face.h; y += 1) {
      for (let x = face.x; x < face.x + face.w; x += 1) {
        data.set(face.color, (y * width + x) * 4);
      }
    }
  }
  return data;
};

describe("coach stamp knockout", () => {
  it("keys connected studio grey from the edges and keeps the face", () => {
    const width = 20;
    const height = 28;
    const data = pack(width, height, [207, 207, 207, 255], {
      x: 6,
      y: 5,
      w: 8,
      h: 14,
      color: [188, 120, 97, 255],
    });
    const [sr, sg, sb] = sampleStudioRgb(data, width, height);
    expect(sr).toBeGreaterThan(190);
    expect(sg).toBeGreaterThan(190);
    expect(sb).toBeGreaterThan(190);
    knockoutStampPixels(data, width, height);
    const face = (x: number, y: number) => data[(y * width + x) * 4 + 3];
    expect(face(0, 0)).toBe(0);
    expect(face(19, 1)).toBe(0);
    expect(face(10, 10)).toBe(255);
    expect(STAMP_STUDIO_THRESH).toBeLessThan(70);
  });

  it("keys Mazzulla-style blue sky without eating warm skin", () => {
    const width = 16;
    const height = 22;
    const data = pack(width, height, [142, 206, 254, 255], {
      x: 4,
      y: 4,
      w: 8,
      h: 12,
      color: [194, 132, 95, 255],
    });
    knockoutStampPixels(data, width, height);
    expect(data[3]).toBe(0);
    expect(data[(8 * width + 8) * 4 + 3]).toBe(255);
  });

  it("flags ESPN 65×90 stamps, including Snyder and the other stamp-only HCs", () => {
    expect(
      isCoachStampUrl(
        "https://a.espncdn.com/i/headshots/nba/coaches/65/52081.jpg",
      ),
    ).toBe(true);
    expect(
      isCoachStampUrl(
        "https://a.espncdn.com/i/headshots/nba/players/full/6809.png",
      ),
    ).toBe(false);
    const stampNames = [
      "Quin Snyder",
      "Joe Mazzulla",
      "Rick Carlisle",
      "Nick Nurse",
      "Mike Woodson",
      "Mike Brown",
    ];
    for (const name of stampNames) {
      const coach = NBA_CURRENT_COACHES.find((row) => row.name === name);
      expect(coach, name).toBeTruthy();
      expect(isCoachStampUrl(coach?.headshotUrl), name).toBe(true);
    }
    expect(isCoachStampUrl(getPlayer("coach-CLE")?.headshotUrl)).toBe(false);
  });
});
