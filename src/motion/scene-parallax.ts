import { noop, prefersReducedMotion } from "./env";

type Box = Pick<DOMRect, "left" | "top" | "width" | "height">;

const clampUnit = (value: number) => (value < -1 ? -1 : value > 1 ? 1 : value);

/** Pointer position relative to the centre of `rect`, from -1 (left/top) to 1 (right/bottom). */
export function pointerToParallax(clientX: number, clientY: number, rect: Box) {
  if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
  return {
    x: clampUnit((clientX - rect.left - rect.width / 2) / (rect.width / 2)),
    y: clampUnit((clientY - rect.top - rect.height / 2) / (rect.height / 2)),
  };
}

export interface SceneParallax {
  /** Lets the foreground settle into its near position (1) or return to the photo's (0). */
  setDepth(depth: 0 | 1): void;
  stop(): void;
}

const FOLLOW = 0.075;
const SETTLED = 0.0006;

/**
 * Depth for the desk scene: the pointer position over the room is written to `--px`/`--py` on the
 * stage (softly eased), `--fo` holds how far the foreground has moved to its near position.
 * scene.css turns the three values into the movement of the layers. The monitor iframe keeps the
 * pointer to itself, so the scene rests while somebody reads or clicks in it.
 */
export function startSceneParallax(room: HTMLElement, stage: HTMLElement): SceneParallax {
  if (prefersReducedMotion()) return { setDepth: noop, stop: noop };

  const current = { x: 0, y: 0, depth: 0 };
  const target = { x: 0, y: 0, depth: 0 };
  let frame = 0;

  const write = () => {
    stage.style.setProperty("--px", current.x.toFixed(4));
    stage.style.setProperty("--py", current.y.toFixed(4));
    stage.style.setProperty("--fo", current.depth.toFixed(4));
  };
  const tick = () => {
    frame = 0;
    let moving = false;
    for (const key of ["x", "y", "depth"] as const) {
      const delta = target[key] - current[key];
      if (Math.abs(delta) <= SETTLED) {
        current[key] = target[key];
        continue;
      }
      current[key] += delta * FOLLOW;
      moving = true;
    }
    write();
    if (moving) schedule();
  };
  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const next = pointerToParallax(event.clientX, event.clientY, room.getBoundingClientRect());
    target.x = next.x;
    target.y = next.y;
    schedule();
  };
  const onLeave = () => {
    target.x = 0;
    target.y = 0;
    schedule();
  };

  room.addEventListener("pointermove", onMove, { passive: true });
  room.addEventListener("pointerleave", onLeave);
  write();

  return {
    setDepth(depth) {
      target.depth = depth;
      schedule();
    },
    stop() {
      if (frame) cancelAnimationFrame(frame);
      room.removeEventListener("pointermove", onMove);
      room.removeEventListener("pointerleave", onLeave);
      stage.style.removeProperty("--px");
      stage.style.removeProperty("--py");
      stage.style.removeProperty("--fo");
    },
  };
}
