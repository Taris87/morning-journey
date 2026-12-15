import { describe, expect, it } from "vitest";
import { activePortal, gateProgress, getPortal } from "./portals";

const viewport = 900;
// A gate track of 210vh: pinned for 110vh.
const height = 1890;

describe("portal rides", () => {
  it("measures the approach of the gate and its pinned track", () => {
    expect(gateProgress(viewport, height, viewport)).toEqual({ approach: 0, progress: 0 });
    expect(gateProgress(450, height, viewport)).toEqual({ approach: 0.5, progress: 0 });
    expect(gateProgress(0, height, viewport)).toEqual({ approach: 1, progress: 0 });
    expect(gateProgress(-495, height, viewport).progress).toBeCloseTo(0.5, 6);
    expect(gateProgress(-990, height, viewport)).toEqual({ approach: 1, progress: 1 });
  });

  it("runs the portal of the gate that is in view and not yet passed", () => {
    const gates = [
      { world: 2, top: -6000, height },
      { world: 3, top: -300, height },
      { world: 4, top: 4000, height },
    ];
    const portal = activePortal(gates, viewport)!;
    expect(portal.to).toBe(3);
    expect(portal.approach).toBe(1);
    expect(portal.progress).toBeCloseTo(300 / 990, 6);
  });

  it("starts as soon as a gate rises into view", () => {
    const portal = activePortal([{ world: 2, top: 800, height }], viewport)!;
    expect(portal).toMatchObject({ to: 2, progress: 0 });
    expect(portal.approach).toBeCloseTo(1 / 9, 6);
  });

  it("runs no portal between gates, below the last one or without boxes", () => {
    expect(activePortal([{ world: 2, top: 950, height }], viewport)).toBeNull();
    expect(activePortal([{ world: 5, top: -2000, height }], viewport)).toBeNull();
    expect(activePortal([{ world: 2, top: 0, height: 0 }], viewport)).toBeNull();
  });

  it("shows no transition before anything was measured", () => {
    expect(getPortal()).toBeNull();
  });
});
