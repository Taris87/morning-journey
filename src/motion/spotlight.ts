import { noop, prefersReducedMotion } from "./env";

/** Surfaces that carry the pointer light (see `.spot-on` in scroll.css). */
export const SPOT_SELECTOR = ".card, .mod, .metric, .commit, .mini, .voice, .cgrid a";

/**
 * Soft light that follows the pointer across cards: writes `--mx`/`--my` (pixels) on the card
 * under the pointer. Only for fine pointers with hover and without reduced motion.
 */
export function startSpotlight(): () => void {
  if (prefersReducedMotion() || typeof window === "undefined") return noop;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return noop;

  const root = document.documentElement;
  let frame = 0;
  let pending: { card: HTMLElement; x: number; y: number } | null = null;

  const flush = () => {
    frame = 0;
    if (!pending) return;
    const { card, x, y } = pending;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${Math.round(x - rect.left)}px`);
    card.style.setProperty("--my", `${Math.round(y - rect.top)}px`);
    pending = null;
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
    const card = event.target.closest<HTMLElement>(SPOT_SELECTOR);
    if (!card) return;
    pending = { card, x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(flush);
  };

  root.classList.add("spot-on");
  document.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    if (frame) cancelAnimationFrame(frame);
    document.removeEventListener("pointermove", onMove);
    root.classList.remove("spot-on");
  };
}
