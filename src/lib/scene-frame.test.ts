import { describe, expect, it } from "vitest";
import { MONITOR, SCENE, monitorMatrix } from "./monitor";
import { MONITOR_SAFE_BOX, coverScene } from "./scene-frame";

/** Projects a point of the 1000 × 549 plane onto the photo (scale 1, no offset). */
function project(x: number, y: number) {
  const values = /matrix3d\((.*)\)/
    .exec(monitorMatrix(1, 0, 0))![1]!
    .split(",")
    .map(Number);
  const [a, b, , p, c, d, , q, , , , , e, f] = values as number[];
  const w = p! * x + q! * y + 1;
  return { x: (a! * x + c! * y + e!) / w, y: (b! * x + d! * y + f!) / w };
}

const SIZES = [
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1440, 700],
  [1920, 1080],
  [2560, 1440],
  [1200, 600],
  [1600, 800],
  [3440, 1440],
] as const;

describe("desk scene frame", () => {
  it("keeps the projected monitor glass inside the safe box", () => {
    for (const [x, y] of [
      [0, 0],
      [MONITOR.width, 0],
      [0, MONITOR.height],
      [MONITOR.width, MONITOR.height],
    ] as const) {
      const point = project(x, y);
      expect(point.x).toBeGreaterThan(MONITOR_SAFE_BOX.left);
      expect(point.x).toBeLessThan(MONITOR_SAFE_BOX.right);
      expect(point.y).toBeGreaterThan(MONITOR_SAFE_BOX.top);
      expect(point.y).toBeLessThan(MONITOR_SAFE_BOX.bottom);
    }
  });

  it("fills common desktop windows without bands", () => {
    for (const [width, height] of SIZES) {
      const frame = coverScene(width, height);
      expect(frame.left, `${width}×${height}`).toBeLessThanOrEqual(0.01);
      expect(frame.top, `${width}×${height}`).toBeLessThanOrEqual(0.01);
      expect(frame.left + frame.width, `${width}×${height}`).toBeGreaterThanOrEqual(width - 0.01);
      expect(frame.top + frame.height, `${width}×${height}`).toBeGreaterThanOrEqual(height - 0.01);
      expect(frame.width / frame.height).toBeCloseTo(SCENE.width / SCENE.height, 6);
    }
  });

  it("never crops the monitor box", () => {
    for (const [width, height] of [...SIZES, [5120, 1440] as const]) {
      const frame = coverScene(width, height);
      const box = MONITOR_SAFE_BOX;
      expect(frame.left + box.left * frame.scale).toBeGreaterThanOrEqual(0);
      expect(frame.left + box.right * frame.scale).toBeLessThanOrEqual(width);
      expect(frame.top + box.top * frame.scale).toBeGreaterThanOrEqual(0);
      expect(frame.top + box.bottom * frame.scale).toBeLessThanOrEqual(height);
    }
  });

  it("crops wide windows at the bottom rather than through the monitor header", () => {
    const frame = coverScene(1600, 800);
    expect(frame.top + MONITOR_SAFE_BOX.top * frame.scale).toBeGreaterThanOrEqual(12);
    expect(frame.top + frame.height).toBeGreaterThan(800);
  });

  it("falls back towards contain only for extremely wide windows", () => {
    const frame = coverScene(5120, 1440);
    expect(frame.width).toBeLessThan(5120);
    expect(frame.left).toBeGreaterThan(0);
  });
});
