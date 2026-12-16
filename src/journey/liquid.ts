import { clamp } from "./math";

/** Distance from the edge of a button at which its colour starts to reach for the pointer. */
const REACH = 130;
/** The body and the drops share one blur-and-threshold filter, so they flow into each other. */
const PULL = 0.2;
const DAMPING = 0.7;

interface Drop {
  el: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/**
 * Buttons with liquid colour: when the pointer comes near, a chain of drops leaves the edge and
 * stretches toward it; when the pointer moves away, the colour flows back.
 */
export function startLiquid(root: HTMLElement, signal: AbortSignal) {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const buttons = [...root.querySelectorAll<HTMLElement>(".j-liquid")].map((el) => ({
    el,
    drops: [...el.querySelectorAll<HTMLElement>("[data-drop]")].map((drop): Drop => ({
      el: drop,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
    })),
    awake: false,
  }));
  const pointer = { x: -1e4, y: -1e4 };
  let frame = 0;

  const tick = () => {
    frame = 0;
    let busy = false;
    // Over one button the neighbours keep their colour, so no drop covers a label.
    const over = document.elementFromPoint(pointer.x, pointer.y)?.closest(".j-liquid");
    for (const button of buttons) {
      const box = button.el.getBoundingClientRect();
      if (!box.width || box.bottom < -REACH || box.top > innerHeight + REACH) continue;
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      const inset = Math.min(box.height / 2, 20);
      // The point inside the button that lies nearest to the pointer: there the colour gives way.
      const bx = clamp(pointer.x, box.left + inset, box.right - inset);
      const by = clamp(pointer.y, box.top + inset, box.bottom - inset);
      const distance = Math.hypot(pointer.x - bx, pointer.y - by);
      const free = !over || over === button.el;
      const pull = free ? clamp(1 - Math.max(0, distance - inset) / REACH) : 0;
      if (!pull && !button.awake) continue;
      let still = pull === 0;
      button.drops.forEach((drop, index) => {
        const share = ((index + 1) / button.drops.length) * Math.min(1, pull * 1.5);
        const tx = pull ? bx - cx + (pointer.x - bx) * share : 0;
        const ty = pull ? by - cy + (pointer.y - by) * share : 0;
        const spring = PULL - index * 0.018;
        drop.vx = (drop.vx + (tx - drop.x) * spring) * DAMPING;
        drop.vy = (drop.vy + (ty - drop.y) * spring) * DAMPING;
        drop.x += drop.vx;
        drop.y += drop.vy;
        if (Math.abs(drop.vx) + Math.abs(drop.vy) + Math.abs(drop.x - tx) > 0.1) still = false;
        drop.el.style.transform = `translate(${drop.x.toFixed(1)}px, ${drop.y.toFixed(1)}px)`;
      });
      button.awake = !still;
      button.el.toggleAttribute("data-near", pull > 0);
      if (button.awake) busy = true;
    }
    if (busy) frame = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  addEventListener(
    "pointermove",
    (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      wake();
    },
    { passive: true, signal },
  );
  document.documentElement.addEventListener(
    "pointerleave",
    () => {
      pointer.x = pointer.y = -1e4;
      wake();
    },
    { signal },
  );
  signal.addEventListener("abort", () => cancelAnimationFrame(frame));
}
