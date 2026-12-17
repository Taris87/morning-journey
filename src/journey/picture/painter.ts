import { clamp } from "../math";
import { Pace } from "./pace";
import { findDecoder } from "./projector";
import { SCENES, openAt, WORLDS, type Mood } from "./scenes";
import { Stage, type Box } from "./stage";

/** A part of the page: name of its scene, and where it lies in CSS pixels. */
export interface Stretch {
  scene: string;
  top: number;
  /** Way of scrolling for which the scene stands. */
  length: number;
}

export type Order =
  | {
      type: "start";
      canvas: OffscreenCanvas | HTMLCanvasElement;
      films: Record<string, string>;
      pictures: Record<string, string>;
      phone: boolean;
    }
  | { type: "size"; width: number; height: number; ratio: number; stretches: Stretch[] }
  | { type: "scroll"; y: number }
  | { type: "points"; forms: Float32Array[] }
  | { type: "slots"; slots: Record<string, Box> }
  | { type: "mood"; lit?: number; released?: number; dark?: number; lights?: number[] }
  | { type: "pointer"; x: number; y: number; over: boolean }
  /** A click at this place opens or closes the picture of a project; null leaves it to the scrolling. */
  | { type: "open"; id: string; open: boolean | null; x: number; y: number }
  | { type: "measure" };

export type Answer =
  { type: "ready" } | { type: "unable" } | { type: "measured"; frames: number[]; off: number[] };

/** Longest time in milliseconds for which a jump waits with the old picture. */
const PATIENCE = 5000;
/** Time in milliseconds in which the picture settles on the scroll position. */
const SETTLE = 38;

/**
 * Runs the pictures of the journey. It lives in its own thread where the browser allows it, so the
 * film keeps its pace while the page is busy, and it sleeps as soon as nothing moves.
 */
export class Painter {
  private stage: Stage | null = null;
  private stretches: Stretch[] = [];
  private y = 0;
  private aim = 0;
  private placed = false;
  private frame = 0;
  private last = 0;
  private ready = false;
  private here = "";
  /** Since when something has been missing in the picture. */
  private since = 0;
  private leapt = 0;
  /** Pictures that are still painted after a movement has ended. */
  private after = 0;
  private stale = true;
  private readonly pace = new Pace();
  /** Whether the last picture was part of a movement that went on. */
  private running = false;
  private ratio = 0;
  private frames: number[] = [];
  private off: number[] = [];
  private readonly goal = { lit: 0, released: 0, dark: 0, hover: 0 };
  private readonly goalLights = new Float32Array(64);
  private readonly goalOpen = new Map<string, number>();
  /** How far the scrolling has opened the picture of the current project. */
  private scrolled = 0;
  private aimed: [number, number] = [0, 0];
  private readonly mood: Mood & { pointer: [number, number] } = {
    lit: 0,
    released: 0,
    dark: 0,
    lights: new Float32Array(64),
    slots: {},
    pointer: [0, 0],
    hover: 0,
    opened: {},
    step: 0,
    phone: false,
  };

  constructor(private readonly answer: (message: Answer) => void) {}

  async take(order: Order) {
    switch (order.type) {
      case "start": {
        const config = await findDecoder();
        if (!config) return this.answer({ type: "unable" });
        try {
          this.mood.phone = order.phone;
          this.stage = new Stage(order.canvas, order, config, () => this.wake());
          this.stage.rehearse();
        } catch {
          return this.answer({ type: "unable" });
        }
        break;
      }
      case "size":
        this.size = order;
        this.stretches = order.stretches;
        break;
      case "scroll":
        this.aim = order.y;
        break;
      case "points":
        this.forms = order.forms;
        break;
      case "slots":
        this.mood.slots = order.slots;
        break;
      case "mood":
        if (order.lit !== undefined) this.goal.lit = order.lit;
        if (order.released !== undefined) this.goal.released = order.released;
        if (order.dark !== undefined) this.goal.dark = order.dark;
        if (order.lights) this.goalLights.set(order.lights);
        break;
      case "pointer":
        this.aimed = [order.x, order.y];
        this.goal.hover = order.over ? 1 : 0;
        break;
      case "open": {
        const { opened } = this.mood;
        if (order.open === null) {
          delete opened[order.id];
          this.goalOpen.delete(order.id);
          break;
        }
        const open = opened[order.id]?.open ?? this.scrolled;
        opened[order.id] = { open, from: [order.x, order.y] };
        this.goalOpen.set(order.id, order.open ? 1 : 0);
        break;
      }
      case "measure":
        this.answer({ type: "measured", frames: this.frames, off: this.off });
        this.frames = [];
        this.off = [];
        return;
    }
    this.wake();
  }

  stop() {
    cancelAnimationFrame(this.frame);
  }

  private size: Extract<Order, { type: "size" }> | null = null;
  private forms: Float32Array[] | null = null;

  private wake() {
    this.stale = true;
    if (!this.frame) this.frame = requestAnimationFrame((now) => this.tick(now));
  }

  /** Lets the values of the mood glide to their goals; true while one of them is on its way. */
  private glide(dt: number): boolean {
    const { mood, goal } = this;
    let busy = false;
    const go = (from: number, to: number, time: number) => {
      const next = from + (to - from) * (1 - Math.exp(-dt / time));
      if (Math.abs(to - next) < 0.004) return to;
      busy = true;
      return next;
    };
    mood.lit = go(mood.lit, goal.lit, 260);
    mood.released = go(mood.released, goal.released, 320);
    mood.dark = go(mood.dark, goal.dark, 220);
    if (goal.hover && mood.hover < 0.02) mood.pointer = [...this.aimed];
    mood.hover = go(mood.hover, goal.hover, goal.hover ? 110 : 170);
    if (mood.hover > 0) {
      mood.pointer[0] = go(mood.pointer[0], this.aimed[0], 60);
      mood.pointer[1] = go(mood.pointer[1], this.aimed[1], 60);
    }
    for (const [id, aim] of this.goalOpen) {
      const own = mood.opened[id];
      if (own && own.open !== aim) own.open = go(own.open, aim, 260);
    }
    for (let i = 0; i < 64; i += 1)
      if (mood.lights[i] !== this.goalLights[i])
        mood.lights[i] = go(mood.lights[i]!, this.goalLights[i]!, 130);
    return busy;
  }

  private tick(now: number) {
    this.frame = 0;
    const { stage, size, stretches, mood } = this;
    if (!stage || !size || !stretches.length) return;
    const dt = Math.min(64, now - this.last || 16);
    if (this.placed && now - this.last < 200) this.frames.push(now - this.last);
    if (this.running) this.pace.note(now - this.last);
    this.last = now;
    const ratio = size.ratio * this.pace.share;
    if (stage.width !== size.width || stage.height !== size.height || this.ratio !== ratio) {
      stage.resize(size.width, size.height, ratio);
      this.ratio = ratio;
      this.stale = true;
    }
    if (this.forms) {
      stage.setPoints(this.forms);
      this.forms = null;
    }

    const from = this.y;
    const leap = !this.placed || Math.abs(this.aim - this.y) > size.height * 1.5;
    if (leap) this.y = this.aim;
    else this.y += (this.aim - this.y) * (1 - Math.exp(-dt / SETTLE));
    if (Math.abs(this.aim - this.y) < 0.12) this.y = this.aim;
    this.placed = true;
    const moving = this.y !== this.aim || this.y !== from;
    this.running = this.y !== this.aim && !leap;
    const gliding = this.glide(dt);

    if (moving || gliding || this.stale) {
      this.stale = false;
      let index = 0;
      while (index + 1 < stretches.length && stretches[index + 1]!.top <= this.y) index += 1;
      const stretch = stretches[index]!;
      const { length } = stretch;
      const p = clamp((this.y - stretch.top) / length);
      const scene = SCENES[stretch.scene];
      this.scrolled = stretch.scene === "live-ticker" ? openAt((p * WORLDS.length) % 1) : 0;
      mood.step = leap ? 0 : (this.y - from) / length;
      // The blur of the movement has to go once everything stands. The browser may hold the very
      // last picture back, so it gets a few more.
      if (mood.step) this.after = 3;
      else if (this.after) this.after -= 1;
      if (this.after) this.stale = true;
      const part = scene?.part?.(p) ?? [];
      const here = [index, ...part].join();
      if (here !== this.here) {
        this.here = here;
        this.supply(index, part);
      }
      // After a jump the old picture stays until the new one is there.
      if (leap) this.leapt = now;
      const films = p < 0.5 ? scene?.films?.slice(0, 1) : scene?.films?.slice(-1);
      const pictures = part.length ? part.slice(0, 2) : (scene?.pictures ?? []);
      if (this.leapt && now - this.leapt < PATIENCE) {
        for (const [name, start, end] of films ?? []) stage.reach(name, start + (end - start) * p);
        if (
          !stage.holds(
            (films ?? []).map(([name]) => name),
            pictures,
          )
        ) {
          this.stale = true;
          this.frame = requestAnimationFrame((next) => this.tick(next));
          return;
        }
      }
      this.leapt = 0;
      stage.begin();
      scene?.paint(stage, p, mood);
      stage.finish();
      if (this.off.length < 4000) this.off.push(stage.off);
      if (stage.complete) {
        this.since = 0;
        this.prepare(index, p);
      } else {
        this.since ||= now;
        if (now - this.since < 12_000) this.stale = true;
      }
      if (!this.ready && stage.complete) {
        this.ready = true;
        this.answer({ type: "ready" });
      }
    }
    if (moving || gliding || this.stale)
      this.frame = requestAnimationFrame((next) => this.tick(next));
  }

  /** Keeps what this scene and its neighbours need, and fetches what comes after them. */
  private supply(index: number, part: readonly string[]) {
    const names = (at: number) => SCENES[this.stretches[at]?.scene ?? ""];
    // What is on screen comes first, then what follows.
    const near = [index, index + 1, index - 1].map(names);
    const films = near.flatMap((scene) => scene?.films?.map(([name]) => name) ?? []);
    const pictures = [
      ...part.slice(0, 2),
      ...near.flatMap((scene) => scene?.pictures ?? []),
      ...part,
    ];
    if (names(index + 1)?.part) pictures.push(...names(index + 1)!.part!(0));
    if (names(index - 1)?.part) pictures.push(...names(index - 1)!.part!(1));
    const ahead = [index + 2, index + 3].flatMap(
      (at) => names(at)?.films?.map(([name]) => name) ?? [],
    );
    this.stage?.want(films, pictures, ahead);
  }

  /** Decodes the first picture of the next scene, or the last one of the scene before. */
  private prepare(index: number, p: number) {
    const own = SCENES[this.stretches[index]!.scene]?.films?.map(([name]) => name) ?? [];
    const warm = (film: readonly [string, number, number] | undefined, at: 1 | 2) => {
      if (film && !own.includes(film[0])) this.stage?.warm(film[0], film[at]);
    };
    if (p > 0.6) warm(SCENES[this.stretches[index + 1]?.scene ?? ""]?.films?.[0], 1);
    if (p < 0.4) warm(SCENES[this.stretches[index - 1]?.scene ?? ""]?.films?.at(-1), 2);
  }
}
