import { describe, expect, it } from "vitest";
import { clickGain } from "./glide";
import { clockText, follow, frameAt, minutesAt, noise, span } from "./math";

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

describe("glide", () => {
  /** Positions per frame after one wheel click. */
  const ride = (target: number) => {
    const way = [0];
    let speed = 0;
    for (let frame = 0; frame < 120; frame += 1) {
      let position = way.at(-1)!;
      [position, speed] = follow(position, target, speed, 0.3, 1 / 60);
      way.push(position);
    }
    return way;
  };

  it("turns a click into many small steps and arrives", () => {
    const way = ride(100);
    const steps = way.slice(1).map((position, index) => position - way[index]!);
    expect(Math.max(...steps)).toBeLessThan(5);
    expect(Math.min(...steps)).toBeGreaterThanOrEqual(0);
    expect(steps[0]).toBeLessThan(2);
    expect(way.at(-1)).toBeCloseTo(100, 1);
  });

  it("does not depend on the frame rate", () => {
    const [slow] = follow(0, 100, 0, 0.3, 1 / 30);
    const [half, speed] = follow(0, 100, 0, 0.3, 1 / 60);
    expect(follow(half, 100, speed, 0.3, 1 / 60)[0]).toBeCloseTo(slow);
  });

  it("makes small steps for single clicks and larger ones for a fast wheel", () => {
    expect(clickGain(400)).toBeCloseTo(0.72);
    expect(clickGain(40)).toBeGreaterThan(1.4);
    expect(clickGain(Infinity)).toBeCloseTo(0.72);
  });
});
