import { describe, expect, it } from "vitest";
import {
  MONITOR,
  MONITOR_SECTIONS,
  NAVIGATE_MESSAGE,
  acceptNavigateMessage,
  isNavigateMessage,
  monitorMatrix,
  zoomToRect,
} from "./monitor";
import { SECTIONS } from "./sections";
import { countByFilter } from "./filter";

const parent = { postMessage: () => undefined } as unknown as MessageEventSource;
const other = { postMessage: () => undefined } as unknown as MessageEventSource;
const origin = "https://example.com";

describe("monitor navigation messages", () => {
  it("accepts whitelisted sections only", () => {
    for (const target of MONITOR_SECTIONS) {
      expect(isNavigateMessage({ type: NAVIGATE_MESSAGE, target })).toBe(true);
    }
    for (const target of ["datenschutz", "../x", "inhalt", "", 3, null, "projekte "]) {
      expect(isNavigateMessage({ type: NAVIGATE_MESSAGE, target })).toBe(false);
    }
    expect(isNavigateMessage({ type: "portfolio-language", target: "projekte" })).toBe(false);
    expect(isNavigateMessage("portfolio-navigate")).toBe(false);
    expect(isNavigateMessage(null)).toBe(false);
  });

  it("accepts messages only from the parent window on the same origin", () => {
    const data = { type: NAVIGATE_MESSAGE, target: "kontakt" };
    expect(acceptNavigateMessage({ data, origin, source: parent }, { parent, origin })).toBe(
      "kontakt",
    );
    expect(acceptNavigateMessage({ data, origin, source: other }, { parent, origin })).toBeNull();
    expect(
      acceptNavigateMessage(
        { data, origin: "https://evil.example", source: parent },
        { parent, origin },
      ),
    ).toBeNull();
    expect(
      acceptNavigateMessage({ data, origin, source: parent }, { parent: null, origin }),
    ).toBeNull();
  });
});

describe("monitor geometry", () => {
  it("shares the navigation order with the application", () => {
    expect([...MONITOR_SECTIONS]).toEqual([...SECTIONS]);
    expect(MONITOR.nav.columns).toBe(MONITOR_SECTIONS.length);
  });

  it("keeps the navigation inside the 1000 × 549 viewport header", () => {
    expect(MONITOR.nav.left + MONITOR.nav.width).toBeLessThanOrEqual(MONITOR.width);
    expect(MONITOR.nav.top + MONITOR.nav.height).toBeLessThanOrEqual(MONITOR.header);
  });

  it("produces the measured projection for the unscaled photo", () => {
    expect(monitorMatrix(1, 0, 0)).toBe(
      "matrix3d(1.2370963524583356,0.08277978356885203,0,0.00024499483175010093,0.034240387000969305,1.0089214751648345,0,0.00002438372242221002,0,0,1,0,488.1169249005868,41.283576647434806,0,1)",
    );
  });
});

describe("camera move into the monitor", () => {
  const room = { left: 0, top: 0, width: 1600, height: 900 };

  it("makes the monitor glass cover the room around its centre", () => {
    const glass = { left: 500, top: 100, width: 400, height: 225 };
    const zoom = zoomToRect(room, glass, 1);
    expect(zoom.scale).toBe(4);
    // The centre of the glass (700, 212.5) lands on the centre of the room (800, 450).
    expect(700 * zoom.scale + zoom.x).toBe(800);
    expect(212.5 * zoom.scale + zoom.y).toBe(450);
  });

  it("covers the room for any aspect ratio and adds the overscan", () => {
    const tall = { left: 600, top: 100, width: 200, height: 450 };
    expect(zoomToRect(room, tall, 1).scale).toBe(8);
    const wide = { left: 200, top: 400, width: 800, height: 90 };
    expect(zoomToRect(room, wide, 1).scale).toBe(10);
    expect(zoomToRect(room, wide).scale).toBeCloseTo(10.4, 10);
  });

  it("takes the position of the room in the viewport into account", () => {
    const offsetRoom = { left: 40, top: 60, width: 1600, height: 900 };
    const glass = { left: 540, top: 160, width: 400, height: 225 };
    expect(zoomToRect(offsetRoom, glass, 1)).toEqual(
      zoomToRect(room, { ...glass, left: 500, top: 100 }, 1),
    );
  });

  it("stays put when the monitor has no size yet", () => {
    expect(zoomToRect(room, { left: 0, top: 0, width: 0, height: 0 })).toEqual({
      scale: 1,
      x: 0,
      y: 0,
    });
  });
});

describe("project filter", () => {
  it("counts every project for 'all' and splits the categories", () => {
    const counts = countByFilter([
      "praxis",
      "fullstack",
      "fullstack",
      "ki",
      "web",
      "web",
      "lern",
      "lern",
      "lern",
      "exp",
    ]);
    expect(counts).toEqual({
      all: 10,
      praxis: 1,
      fullstack: 2,
      ki: 1,
      web: 2,
      lern: 3,
      exp: 1,
    });
  });
});
