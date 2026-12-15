import { describe, expect, it } from "vitest";
import { pointerToParallax } from "./scene-parallax";

const room = { left: 100, top: 50, width: 1200, height: 600 };

describe("pointerToParallax", () => {
  it("is zero in the centre of the room", () => {
    expect(pointerToParallax(700, 350, room)).toEqual({ x: 0, y: 0 });
  });

  it("reaches -1 and 1 at the edges", () => {
    expect(pointerToParallax(100, 50, room)).toEqual({ x: -1, y: -1 });
    expect(pointerToParallax(1300, 650, room)).toEqual({ x: 1, y: 1 });
    expect(pointerToParallax(1000, 200, room)).toEqual({ x: 0.5, y: -0.5 });
  });

  it("never leaves the range outside the room", () => {
    expect(pointerToParallax(-400, 5000, room)).toEqual({ x: -1, y: 1 });
  });

  it("rests while the room has no size", () => {
    expect(pointerToParallax(10, 10, { left: 0, top: 0, width: 0, height: 0 })).toEqual({
      x: 0,
      y: 0,
    });
  });
});
