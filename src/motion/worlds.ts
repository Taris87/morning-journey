import { canObserve, isRendered, noop } from "./env";

/** World shown before the observer runs (server render, no JavaScript): the first one. */
export const FIRST_WORLD = 1;

/**
 * The world whose container holds the reading line: the last rendered container whose top edge
 * has passed the line. `tops` holds one entry per world (null when the container has no box,
 * for example while the desk scene hides the application). Returns null when nothing is rendered.
 */
export function worldAt(tops: readonly (number | null)[], line: number): number | null {
  let current: number | null = null;
  tops.forEach((top, index) => {
    if (top === null) return;
    if (current === null || top <= line) current = index + 1;
  });
  return current;
}

let active = FIRST_WORLD;
const listeners = new Set<() => void>();

/** Current world (1 to 5) for useSyncExternalStore. */
export function getWorld(): number {
  return active;
}

export function subscribeWorld(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setWorld(world: number) {
  document.documentElement.dataset.world = String(world);
  if (world === active) return;
  active = world;
  listeners.forEach((listener) => listener());
}

/**
 * Tracks the worlds of the application (`main [data-world]`) and mirrors them on <html>:
 * - `data-world`: the world that holds the middle of the viewport (stage, indicator, world bar);
 * - `data-world-near`: worlds within one viewport of the visible area, so the stage renders
 *   their layers (and loads their photos) on approach.
 * It runs with reduced motion too, since it only changes state. The cleanup removes both.
 */
export function startWorlds(): () => void {
  if (!canObserve()) return noop;
  const containers = Array.from(document.querySelectorAll<HTMLElement>("main [data-world]"));
  if (!containers.length) return noop;
  const root = document.documentElement;
  const near = new Set<number>();

  const update = () => {
    const tops = containers.map((element) =>
      isRendered(element) ? element.getBoundingClientRect().top : null,
    );
    const world = worldAt(tops, window.innerHeight / 2);
    if (world !== null) setWorld(world);
  };

  // A zero-height band in the middle of the viewport: entries change exactly at world borders.
  const current = new IntersectionObserver(update, { rootMargin: "-50% 0px -50% 0px" });
  const approach = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const world = containers.indexOf(entry.target as HTMLElement) + 1;
        if (entry.isIntersecting) near.add(world);
        else near.delete(world);
      }
      root.dataset.worldNear = [...near].sort().join(" ");
    },
    { rootMargin: "100% 0px 100% 0px" },
  );
  containers.forEach((element) => {
    current.observe(element);
    approach.observe(element);
  });
  update();

  return () => {
    current.disconnect();
    approach.disconnect();
    delete root.dataset.world;
    delete root.dataset.worldNear;
    active = FIRST_WORLD;
    listeners.forEach((listener) => listener());
  };
}
