import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readReel } from "./film";

const folder = "public/journey";

describe("films", () => {
  it.each(readdirSync(folder))("%s is complete and can be entered at every group", (name) => {
    const file = readFileSync(`${folder}/${name}`);
    const reel = readReel(new Uint8Array(file).buffer);
    const phone = name.endsWith("-phone.bin");
    expect([reel.width, reel.height]).toEqual(phone ? [580, 900] : [1600, 900]);
    expect(reel.due[0]).toBe(0);
    expect(reel.due.at(-1)).toBeCloseTo(1);
    expect([...reel.due]).toEqual([...reel.due].sort((a, b) => a - b));
    const bytes = reel.frames.reduce((sum, frame) => sum + frame.length, 0);
    expect(16 + reel.frames.length * 8 + bytes).toBe(file.length);
    reel.frames.forEach((frame, index) => {
      // Third bit of a VP9 frame: 0 for a complete picture.
      expect(((frame[0]! >> 2) & 1) === 0).toBe(index % reel.group === 0);
    });
    expect(file.length).toBeLessThan(phone ? 3_000_000 : 6_000_000);
  });
});
