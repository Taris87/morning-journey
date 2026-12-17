import { clamp, follow } from "./math";

/** Seconds the camera takes to catch up with the wheel. */
const LAG = 0.42;
/** Pause in milliseconds after which a new gesture begins. */
const PAUSE = 180;

/**
 * Share of a wheel click that the page travels. Single clicks make small steps, so nothing is
 * skipped; a wheel that is spun quickly gets ahead faster.
 */
export const clickGain = (sinceLast: number) => 0.8 + clamp((170 - sinceLast) / 120) * 0.9;

/**
 * A mouse wheel scrolls in jumps. Here every click only moves a target and the page follows it
 * softly, so several clicks melt into one camera move. Touchpads, touch, keys and the scroll bar
 * are smooth already and stay as they are.
 */
export function startGlide(onMove: (y: number) => void, signal: AbortSignal) {
  let frame = 0;
  let last = 0;
  let position = 0;
  let speed = 0;
  let target = 0;
  let placed = 0;
  let before = -Infinity;
  let wheel = false;

  const move = (now: number) => {
    frame = 0;
    // A link, a key or the scroll bar has taken over.
    if (Math.abs(scrollY - placed) > 2) return;
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    last = now;
    [position, speed] = follow(position, target, speed, LAG, dt);
    const arrived = Math.abs(target - position) < 0.4 && Math.abs(speed) < 8;
    if (arrived) position = target;
    scrollTo({ top: position, behavior: "instant" });
    placed = scrollY;
    onMove(position);
    if (!arrived) frame = requestAnimationFrame(move);
  };

  addEventListener(
    "wheel",
    (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.shiftKey || !event.deltaY) return;
      if (document.querySelector("dialog[open]")) return;
      const since = event.timeStamp - before;
      before = event.timeStamp;
      const unit = event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? innerHeight : 1;
      const delta = event.deltaY * unit;
      // The first event of a gesture tells a wheel from a touchpad, which starts with tiny steps.
      if (since > PAUSE) wheel = Math.abs(delta) >= 40;
      if (!wheel) return;
      event.preventDefault();
      if (!frame) {
        position = target = placed = scrollY;
        speed = 0;
        last = performance.now();
        frame = requestAnimationFrame(move);
      }
      const end = document.documentElement.scrollHeight - innerHeight;
      target = clamp(target + delta * clickGain(since), 0, end);
    },
    { passive: false, signal },
  );
  signal.addEventListener("abort", () => cancelAnimationFrame(frame));
}
