import { describe, expect, it } from "vitest";
import { clockText, frameAt, minutesAt, noise, span } from "./math";

describe("clock", () => {
  it("writes minutes as a time of day", () => {
    expect(clockText(311)).toBe("05:11");
    expect(clockText(540)).toBe("09:00");
    expect(clockText(419.6)).toBe("07:00");
  });

  it("runs evenly through the stops of a track", () => {
    expect(minutesAt([311, 319], 0)).toBe(311);
    expect(minutesAt([311, 319], 1)).toBe(319);
    expect(minutesAt([100, 200, 240], 0.5)).toBe(200);
    expect(minutesAt([100, 200, 240], 0.75)).toBe(220);
    expect(minutesAt([540], 0.3)).toBe(540);
    expect(minutesAt([100, 200], 7)).toBe(200);
  });
});

describe("film", () => {
  const due = [0, 0.1, 0.2, 0.7, 1];

  it("shows the frame whose moment is nearest", () => {
    expect(frameAt(due, 0)).toBe(0);
    expect(frameAt(due, 0.12)).toBe(1);
    expect(frameAt(due, 0.4)).toBe(2);
    expect(frameAt(due, 0.5)).toBe(3);
    expect(frameAt(due, 1)).toBe(4);
  });
});

describe("helpers", () => {
  it("eases between two positions and stays inside them", () => {
    expect(span(0.1, 0.2, 0.4)).toBe(0);
    expect(span(0.3, 0.2, 0.4)).toBeCloseTo(0.5);
    expect(span(0.9, 0.2, 0.4)).toBe(1);
  });

  it("gives every cell its own stable number", () => {
    expect(noise(3, 8)).toBe(noise(3, 8));
    expect(noise(3, 8)).not.toBe(noise(8, 3));
    for (let i = 0; i < 50; i += 1) {
      expect(noise(i, i * 2)).toBeGreaterThanOrEqual(0);
      expect(noise(i, i * 2)).toBeLessThan(1);
    }
  });
});
