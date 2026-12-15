import { SECTIONS, type SectionId } from "./sections";

/** Geometry of the monitor route (iframe viewport) shared by its header and the scene's hit areas. */
export const MONITOR = {
  width: 1000,
  height: 549,
  header: 60,
  nav: { left: 232, top: 8, width: 744, height: 44, columns: 7 },
} as const;

export const MONITOR_SECTIONS: readonly SectionId[] = SECTIONS;

/** Media condition under which the desk scene replaces the plain application as start view. */
export const DESKTOP_SCENE_QUERY =
  "(min-width: 1200px) and (min-height: 600px) and (hover: hover) and (pointer: fine)";

export const NAVIGATE_MESSAGE = "portfolio-navigate";

export type NavigateMessage = { type: typeof NAVIGATE_MESSAGE; target: SectionId };

export function isMonitorSection(value: unknown): value is SectionId {
  return typeof value === "string" && (MONITOR_SECTIONS as readonly string[]).includes(value);
}

export function isNavigateMessage(data: unknown): data is NavigateMessage {
  if (typeof data !== "object" || data === null) return false;
  const record = data as Record<string, unknown>;
  return record.type === NAVIGATE_MESSAGE && isMonitorSection(record.target);
}

type MessageLike = Pick<MessageEvent, "data" | "origin" | "source">;

/**
 * Accepts a navigation request only from the embedding parent window on the same origin
 * and only for whitelisted section IDs.
 */
export function acceptNavigateMessage(
  event: MessageLike,
  context: { parent: MessageEventSource | null; origin: string },
): SectionId | null {
  if (context.parent === null || event.source !== context.parent) return null;
  if (event.origin !== context.origin) return null;
  return isNavigateMessage(event.data) ? event.data.target : null;
}

/** Perspective transform of the 1000 × 549 plane onto the monitor glass of the 1672 × 941 photo. */
export const SCENE = { width: 1672, height: 941 } as const;

const MATRIX = {
  a0: 1.2370963524583356,
  b0: 0.08277978356885203,
  c0: 0.034240387000969305,
  d0: 1.0089214751648345,
  e0: 488.1169249005868,
  f0: 41.283576647434806,
  p: 0.00024499483175010093,
  q: 0.00002438372242221002,
} as const;

export function monitorMatrix(scale: number, offsetX: number, offsetY: number): string {
  const { a0, b0, c0, d0, e0, f0, p, q } = MATRIX;
  const a = scale * a0 + offsetX * p;
  const b = scale * b0 + offsetY * p;
  const c = scale * c0 + offsetX * q;
  const d = scale * d0 + offsetY * q;
  const e = scale * e0 + offsetX;
  const f = scale * f0 + offsetY;
  return `matrix3d(${a},${b},0,${p},${c},${d},0,${q},0,0,1,0,${e},${f},0,1)`;
}

type Box = Pick<DOMRect, "left" | "top" | "width" | "height">;

/**
 * Camera move into the monitor: scale and offset (transform origin 0 0 of `container`) that make
 * `target`, the projected monitor glass, cover the whole container. `overscan` pushes the bezel
 * safely out of view.
 */
export function zoomToRect(
  container: Box,
  target: Box,
  overscan = 1.04,
): { scale: number; x: number; y: number } {
  if (target.width <= 0 || target.height <= 0) return { scale: 1, x: 0, y: 0 };
  const scale =
    Math.max(container.width / target.width, container.height / target.height) * overscan;
  const centerX = target.left - container.left + target.width / 2;
  const centerY = target.top - container.top + target.height / 2;
  return {
    scale,
    x: container.width / 2 - centerX * scale,
    y: container.height / 2 - centerY * scale,
  };
}
