export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const ease = (t: number) => t * t * (3 - 2 * t);
/** Progress of `value` between `from` and `to`, eased and limited to 0…1. */
export const span = (value: number, from: number, to: number) =>
  ease(clamp((value - from) / (to - from)));

/**
 * One step of a soft chase: position and speed after `dt` seconds. It starts and ends gently and
 * never overshoots a target that stands still.
 */
export function follow(
  position: number,
  target: number,
  speed: number,
  lag: number,
  dt: number,
): [position: number, speed: number] {
  const pull = 2 / lag;
  const fade = Math.exp(-pull * dt);
  const away = position - target;
  const push = (speed + pull * away) * dt;
  return [target + (away + push) * fade, (speed - pull * push) * fade];
}

/** Minutes at progress `p`, with the stops spread evenly over the way. */
export function minutesAt(stops: readonly number[], p: number): number {
  if (stops.length < 2) return stops[0] ?? 0;
  const at = clamp(p) * (stops.length - 1);
  const index = Math.min(Math.floor(at), stops.length - 2);
  const from = stops[index] ?? 0;
  return from + ((stops[index + 1] ?? from) - from) * (at - index);
}

export function clockText(minutes: number): string {
  const whole = Math.round(minutes);
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}

/** Stable pseudo-random number from 0 to 1 for a cell. */
export function noise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Index of the frame that is due at progress `t`; `due` rises from 0 to 1. */
export function frameAt(due: ArrayLike<number>, t: number): number {
  let low = 0;
  let high = due.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((due[middle] ?? 0) < t) low = middle + 1;
    else high = middle;
  }
  const before = due[low - 1];
  return before !== undefined && t - before < (due[low] ?? 1) - t ? low - 1 : low;
}
