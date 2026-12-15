import { noop, prefersReducedMotion } from "./env";
import { pinProgress } from "./scroll-scenes";

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

/**
 * Progress through the track of a world gate: `approach` runs while the gate rises from the
 * bottom of the viewport to its top, `progress` while the track is pinned (0 to 1 each).
 */
export function gateProgress(
  top: number,
  height: number,
  viewport: number,
): { approach: number; progress: number } {
  return {
    approach: clamp01((viewport - top) / Math.max(1, viewport)),
    // `|| 0` turns the -0 of a gate exactly at the top into a plain 0.
    progress: pinProgress(top, height, viewport) || 0,
  };
}

export interface GateBox {
  /** Number of the world the gate opens (2 to 5). */
  world: number;
  top: number;
  height: number;
}

export interface Portal {
  /** The world the portal leads into; the one before it is left behind. */
  to: number;
  approach: number;
  progress: number;
}

/**
 * The portal that runs: the first gate that has entered the viewport and whose track has not
 * been passed yet. Gates without a box (hidden application) never run.
 */
export function activePortal(gates: readonly GateBox[], viewport: number): Portal | null {
  for (const gate of gates) {
    if (gate.height <= 0) continue;
    const { approach, progress } = gateProgress(gate.top, gate.height, viewport);
    if (approach > 0 && progress < 1) return { to: gate.world, approach, progress };
  }
  return null;
}

/** The transition currently shown, for the header indicator ("Welt 2 → 3"). */
export interface PortalPair {
  from: number;
  to: number;
}

let pair: PortalPair | null = null;
const listeners = new Set<() => void>();

export function getPortal(): PortalPair | null {
  return pair;
}

export function subscribePortal(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setPortal(next: PortalPair | null) {
  if (next?.to === pair?.to) return;
  pair = next;
  listeners.forEach((listener) => listener());
}

// Same soft follow as the scroll scenes: movement glides instead of stepping with the wheel.
const FOLLOW = 0.2;
const SETTLED = 0.0004;

/**
 * Portal rides between the worlds. While a gate (`[data-world-gate]`) passes through the
 * viewport, the world stage gets `data-portal` (the world ahead) and the progress values `--a`
 * (approach) and `--q` (pinned track); the two worlds involved are marked with
 * `data-portal-role="from" | "to"`. worlds.css turns this into the ride: the old world darkens
 * and moves closer, the next one opens in a window in the middle until it fills the screen.
 * Everything is derived from the positions of the gates on every frame, so jumps, anchors and
 * restored scroll positions never leave a ride half open. Nothing runs with reduced motion: the
 * gates are then short blocks and the worlds simply change.
 */
export function startPortals(): () => void {
  if (typeof window === "undefined" || prefersReducedMotion()) return noop;
  const stage = document.querySelector<HTMLElement>(".world-stage");
  const gates = Array.from(document.querySelectorAll<HTMLElement>("[data-world-gate]"));
  if (!stage || !gates.length) return noop;
  const scenes = new Map<number, HTMLElement>();
  stage.querySelectorAll<HTMLElement>("[data-world-scene]").forEach((scene) => {
    scenes.set(Number(scene.dataset.worldScene), scene);
  });

  const target = { to: 0, approach: 0, progress: 0 };
  const current = { to: 0, approach: 0, progress: 0 };
  let marked: HTMLElement[] = [];
  let frame = 0;

  const measure = () => {
    const viewport = window.innerHeight;
    const portal = activePortal(
      gates.map((gate) => {
        const rect = gate.getBoundingClientRect();
        return { world: Number(gate.dataset.worldGate), top: rect.top, height: rect.height };
      }),
      viewport,
    );
    target.to = portal?.to ?? 0;
    target.approach = portal?.approach ?? 0;
    target.progress = portal?.progress ?? 0;
  };

  const clear = () => {
    delete stage.dataset.portal;
    stage.style.removeProperty("--a");
    stage.style.removeProperty("--q");
    marked.forEach((element) => delete element.dataset.portalRole);
    marked = [];
    setPortal(null);
  };

  const write = () => {
    if (!current.to) {
      if (stage.dataset.portal) clear();
      return;
    }
    if (stage.dataset.portal !== String(current.to)) {
      clear();
      stage.dataset.portal = String(current.to);
      const from = scenes.get(current.to - 1);
      const to = scenes.get(current.to);
      if (from) from.dataset.portalRole = "from";
      if (to) to.dataset.portalRole = "to";
      marked = [from, to].filter((element): element is HTMLElement => Boolean(element));
      setPortal({ from: current.to - 1, to: current.to });
    }
    stage.style.setProperty("--a", current.approach.toFixed(4));
    stage.style.setProperty("--q", current.progress.toFixed(4));
  };

  const tick = () => {
    frame = 0;
    measure();
    let moving = false;
    if (target.to !== current.to) {
      // Another gate (or none): no glide across gates, start from the measured values.
      Object.assign(current, target);
    } else {
      for (const key of ["approach", "progress"] as const) {
        const delta = target[key] - current[key];
        if (Math.abs(delta) <= SETTLED) {
          current[key] = target[key];
          continue;
        }
        current[key] += delta * FOLLOW;
        moving = true;
      }
    }
    write();
    if (moving) schedule();
  };

  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  measure();
  Object.assign(current, target);
  write();

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  window.addEventListener("pageshow", schedule);

  return () => {
    if (frame) cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    window.removeEventListener("load", schedule);
    window.removeEventListener("pageshow", schedule);
    clear();
  };
}
