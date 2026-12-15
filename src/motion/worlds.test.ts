import { describe, expect, it } from "vitest";
import { FIRST_WORLD, getWorld, worldAt } from "./worlds";

describe("current world", () => {
  const line = 400;

  it("is the last world whose top edge has passed the reading line", () => {
    expect(worldAt([-3000, -900, 380, 1500, 2600], line)).toBe(3);
    expect(worldAt([-3000, -900, 401, 1500, 2600], line)).toBe(2);
    expect(worldAt([-9000, -7000, -5000, -3000, -1000], line)).toBe(5);
  });

  it("stays on the first world above the first border", () => {
    expect(worldAt([60, 3000, 4000, 5000, 6000], line)).toBe(1);
    expect(worldAt([600, 3000, 4000, 5000, 6000], line)).toBe(1);
  });

  it("skips worlds without a box and gives up when nothing is rendered", () => {
    expect(worldAt([null, null, null, null, null], line)).toBeNull();
    expect(worldAt([-200, null, 300, null, null], line)).toBe(3);
  });

  it("starts on the first world before anything was measured", () => {
    expect(getWorld()).toBe(FIRST_WORLD);
  });
});
