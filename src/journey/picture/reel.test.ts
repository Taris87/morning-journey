import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { placeAt, readReel } from "./reel";

const folder = "public/journey";
const films = readdirSync(folder).filter((name) => name.endsWith(".bin"));

describe("films", () => {
  it("come in a wide and an upright version", () => {
    const wide = films.filter((name) => !name.endsWith("-phone.bin"));
    expect(films).toHaveLength(wide.length * 2);
    for (const name of wide) expect(films).toContain(name.replace(".bin", "-phone.bin"));
  });

  it.each(films)("%s is complete and can be entered at every group", (name) => {
    const file = readFileSync(`${folder}/${name}`);
    const reel = readReel(new Uint8Array(file).buffer);
    const count = reel.frames.length;
    const phone = name.endsWith("-phone.bin");
    expect([reel.width, reel.height]).toEqual(phone ? [580, 900] : [1280, 720]);
    expect(reel.due[0]).toBe(0);
    expect(reel.due.at(-1)).toBeCloseTo(1);
    expect([...reel.due]).toEqual([...reel.due].sort((a, b) => a - b));
    expect(reel.motion.maps).toHaveLength(count * reel.motion.width * reel.motion.height * 2);
    // Nothing moves farther than a quarter of the picture between two frames.
    expect(Math.max(...reel.motion.scale)).toBeLessThan(0.25);
    const bytes = reel.frames.reduce((sum, frame) => sum + frame.length, 0);
    expect(24 + count * 12 + reel.motion.maps.length + bytes).toBe(file.length);
    reel.frames.forEach((frame, index) => {
      // Third bit of a VP9 frame: 0 for a complete picture.
      expect(((frame[0]! >> 2) & 1) === 0).toBe(index % reel.group === 0);
    });
  });
});

describe("place in a film", () => {
  it("lies between two frames and stays inside the film", () => {
    const due = [0, 0.1, 0.5, 1];
    expect(placeAt(due, -1)).toBe(0);
    expect(placeAt(due, 0.05)).toBeCloseTo(0.5);
    expect(placeAt(due, 0.3)).toBeCloseTo(1.5);
    expect(placeAt(due, 0.75)).toBeCloseTo(2.5);
    expect(placeAt(due, 2)).toBe(3);
  });
});
