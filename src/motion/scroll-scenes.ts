import { noop, prefersReducedMotion } from "./env";

/** Class on <html> that switches on the scroll-linked styles in scroll.css. */
export const SCENE_ROOT_CLASS = "sc-on";

/**
 * How the progress of a `[data-sc]` element is measured (written to its `--p`, 0 to 1):
 * - `view`: from its top edge entering at the bottom of the viewport to its bottom edge leaving
 *   at the top;
 * - `exit`: from its top edge at the top of the viewport to its bottom edge reaching it (hero);
 * - `pin`:  through a tall track with a sticky child, from the track's top at the top of the
 *   viewport to its bottom at the bottom of the viewport;
 * - `page`: through the whole document.
 */
export type SceneMode = "view" | "exit" | "pin" | "page";

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

export function viewProgress(top: number, height: number, viewport: number): number {
  return clamp01((viewport - top) / (height + viewport));
}

export function exitProgress(top: number, height: number): number {
  return clamp01(-top / Math.max(1, height));
}

export function pinProgress(top: number, height: number, viewport: number): number {
  const distance = height - viewport;
  if (distance <= 0) return top <= 0 ? 1 : 0;
  return clamp01(-top / distance);
}

export function pageProgress(scrollY: number, scrollHeight: number, viewport: number): number {
  const distance = scrollHeight - viewport;
  return distance <= 0 ? 0 : clamp01(scrollY / distance);
}

/** Index of the current step when a progress range is split into `steps` equal parts. */
export function stepOf(progress: number, steps: number): number {
  if (steps <= 1) return 0;
  return Math.min(steps - 1, Math.floor(clamp01(progress) * steps));
}

function modeOf(element: HTMLElement): SceneMode {
  const mode = element.dataset.sc;
  return mode === "exit" || mode === "pin" || mode === "page" ? mode : "view";
}

interface Scene {
  element: HTMLElement;
  mode: SceneMode;
  steps: number;
  /** Displayed (eased) and measured progress. */
  current: number;
  target: number;
  step: number;
  active: boolean;
  /** Layouts the scene belongs to (`data-sc-media`); elsewhere it costs nothing. */
  media: MediaQueryList | null;
  /** Property that receives the progress: `--p`, or the one named by `data-sc-var`. */
  property: string;
}

// Share of the remaining distance covered per frame: a short, soft follow without scroll-jacking.
const FOLLOW = 0.2;
const SETTLED = 0.0004;

/**
 * Scroll-linked progress for `[data-sc]` elements. Each element gets `--p` (eased towards the
 * measured value, so movements glide instead of stepping with the wheel) and, with
 * `data-sc-steps`, a `data-sc-step` index. Only elements near the viewport are measured, and
 * with `data-sc-media` only while that media query matches: every write to `--p` makes the browser
 * restyle the whole subtree, so a layout that does not use the progress must not receive it.
 * Elements with many descendants that do not move themselves use `data-sc-var` with "--here" (1
 * until the first value) or "--gone" (0 until then): these properties do not inherit, only the
 * parts that ask for them (`--gone: inherit`) are restyled.
 * With reduced motion nothing is started and the styles keep their static end state.
 */
export function startScrollScenes(): () => void {
  if (prefersReducedMotion() || typeof window === "undefined") return noop;
  // On phones the browser links the elements marked `data-sc-native` to the finger by itself
  // (scroll.css), beside the main thread. With a mouse wheel, which moves in steps, they follow
  // the eased values from here like everything else.
  const native =
    typeof CSS !== "undefined" && CSS.supports?.("animation-timeline", "view()") === true;
  const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-sc]"));
  const mediaOf = (element: HTMLElement) =>
    element.dataset.scMedia ??
    (native && element.hasAttribute("data-sc-native") ? "(min-width: 900px)" : undefined);
  if (!elements.length) return noop;

  const root = document.documentElement;
  const scenes: Scene[] = elements.map((element) => ({
    element,
    mode: modeOf(element),
    steps: Number(element.dataset.scSteps) || 0,
    current: -1,
    target: 0,
    step: -1,
    active: modeOf(element) === "page",
    media: mediaOf(element) ? window.matchMedia(mediaOf(element)!) : null,
    property: element.dataset.scVar || "--p",
  }));
  const running = (scene: Scene) => scene.active && scene.media?.matches !== false;
  const byElement = new Map(scenes.map((scene) => [scene.element, scene]));

  let frame = 0;
  let measureNeeded = true;

  const measure = () => {
    const viewport = window.innerHeight;
    for (const scene of scenes) {
      if (!running(scene)) continue;
      if (scene.mode === "page") {
        scene.target = pageProgress(window.scrollY, root.scrollHeight, viewport);
        continue;
      }
      const rect = scene.element.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      scene.target =
        scene.mode === "exit"
          ? exitProgress(rect.top, rect.height)
          : scene.mode === "pin"
            ? pinProgress(rect.top, rect.height, viewport)
            : viewProgress(rect.top, rect.height, viewport);
    }
  };

  const write = (scene: Scene, value: number) => {
    scene.current = value;
    scene.element.style.setProperty(scene.property, value.toFixed(4));
    if (scene.steps) {
      const step = stepOf(value, scene.steps);
      if (step !== scene.step) {
        scene.step = step;
        scene.element.dataset.scStep = String(step);
      }
    }
  };

  const tick = () => {
    frame = 0;
    if (measureNeeded) {
      measure();
      measureNeeded = false;
    }
    let moving = false;
    for (const scene of scenes) {
      if (!running(scene)) continue;
      if (scene.current < 0) {
        write(scene, scene.target);
        continue;
      }
      const delta = scene.target - scene.current;
      if (Math.abs(delta) <= SETTLED) {
        if (delta !== 0) write(scene, scene.target);
        continue;
      }
      write(scene, scene.current + delta * FOLLOW);
      moving = true;
    }
    if (moving) schedule();
  };

  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  const onScroll = () => {
    measureNeeded = true;
    schedule();
  };

  const observer =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const scene = byElement.get(entry.target as HTMLElement);
              if (scene) scene.active = entry.isIntersecting;
            }
            onScroll();
          },
          { rootMargin: "25% 0px 25% 0px" },
        )
      : null;

  for (const scene of scenes) {
    if (scene.mode === "page") continue;
    if (observer) observer.observe(scene.element);
    else scene.active = true;
  }

  root.classList.add(SCENE_ROOT_CLASS);
  measure();
  // The first values are written at once (no glide from 0 on a restored scroll position).
  for (const scene of scenes) if (running(scene)) write(scene, scene.target);

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", onScroll);

  return () => {
    if (frame) cancelAnimationFrame(frame);
    observer?.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    window.removeEventListener("load", onScroll);
    root.classList.remove(SCENE_ROOT_CLASS);
    for (const scene of scenes) {
      scene.element.style.removeProperty(scene.property);
      delete scene.element.dataset.scStep;
    }
  };
}
