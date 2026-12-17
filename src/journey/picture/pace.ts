/** Time in milliseconds after which a picture comes too late for an even movement. */
const LATE = 27;
/** The canvas gets this much smaller with every step, down to the last one. */
const STEPS = [1, 0.86, 0.75] as const;

/**
 * Watches whether the pictures keep pace while the visitor scrolls. Where a computer is busy with
 * other things, a slightly smaller canvas brings the even movement back. The films lose nothing,
 * they have fewer points than the canvas anyway.
 */
export class Pace {
  private step = 0;
  private debt = 0;

  /** Share of the full size at which to paint. */
  get share(): number {
    return STEPS[this.step]!;
  }

  /** Takes the time since the picture before, counted only within a running movement. */
  note(time: number) {
    this.debt = time > LATE ? this.debt + 1 : Math.max(0, this.debt - 0.1);
    if (this.debt < 8 || this.step === STEPS.length - 1) return;
    this.step += 1;
    this.debt = 0;
  }
}
