import { describe, expect, it } from "vitest";
import { SCENES, type Mood } from "./scenes";
import type { Box, Look, Stage } from "./stage";

/** The opaque part of the trees, as a share of their width. */
const DENSE = 0.82;

/** Writes down what the ride paints instead of painting it. */
function ride(width: number, height: number, p: number) {
  const pictures: { name: string; box: Box; look: Look }[] = [];
  const trees: Box[] = [];
  const wide = Math.max(width, (height * 16) / 9);
  const tall = (wide * 9) / 16;
  const stage = {
    width,
    height,
    cover: { x: (width - wide) / 2, y: (height - tall) / 2, width: wide, height: tall },
    sizeOf: () => ({ width: 1600, height: 900 }),
    picture: (name: string, box: Box, look: Look) => pictures.push({ name, box, look }),
    pair: (name: string, _: string, __: unknown, box: Box, look: Look) =>
      pictures.push({ name, box, look }),
    cutOut: (name: string, box: Box) => name.startsWith("trees") && trees.push(box),
    veil: () => {},
  };
  const mood = { phone: width < 800, slots: {}, opened: {}, hover: 0, step: 0.0004 };
  SCENES["live-ticker"]!.paint(stage as unknown as Stage, p, mood as unknown as Mood);
  return { pictures, trees, clip: pictures[0]!.look.clip!, phone: mood.phone };
}

describe("the ride between two projects", () => {
  for (const [width, height] of [
    [1375, 983],
    [1920, 950],
    [1280, 620],
    [390, 844],
    [375, 667],
  ] as const)
    it(`shows no mirrored picture and no seam at ${width} × ${height}`, () => {
      for (let step = 0; step <= 2800; step += 1) {
        const { pictures, trees, clip, phone } = ride(width, height, step / 2800);
        expect(
          pictures.map(({ name }) => name),
          `at ${step}`,
        ).not.toContain(undefined);
        for (const { look } of pictures) {
          const [x, y, w, h] = look.part ?? [0, 0, 1, 1];
          expect(Math.min(x, y, 1 - x - w, 1 - y - h)).toBeGreaterThan(-1e-6);
        }
        // Side by side the pictures fill the window.
        const boxes = pictures.map(({ box }) => box).sort((a, b) => a.x - b.x);
        let end = clip.x;
        for (const box of boxes) {
          expect(box.x).toBeLessThan(end + 0.01);
          end = Math.max(end, box.x + box.width);
        }
        expect(end).toBeGreaterThan(clip.x + clip.width - 0.01);
        // Where a world ends, trees stand in front, or the frame of the window.
        const frame = phone ? 0 : clip.width * 0.035;
        for (const { name, box } of pictures) {
          if (!name.startsWith("world") || name === "world-tunnel") continue;
          for (const [edge, side] of [
            [box.x, "left"],
            [box.x + box.width, "right"],
          ] as const) {
            if (edge < clip.x + frame || edge > clip.x + clip.width - frame) continue;
            const hidden = trees.some(
              (tree) => Math.abs(edge - tree.x - tree.width / 2) <= (tree.width * DENSE) / 2,
            );
            expect(hidden, `${name} ${side} at ${step}`).toBe(true);
          }
        }
      }
    });
});
