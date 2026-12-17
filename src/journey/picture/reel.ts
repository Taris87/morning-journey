import { clamp } from "../math";
import type { Projector } from "./projector";
import type { Picture, Textures } from "./texture";

export interface ReelData {
  width: number;
  height: number;
  /** Frames per group. A group starts with a complete picture and can be decoded on its own. */
  group: number;
  /** Moment at which each frame is due, from 0 to 1. Quick moves get more scrolling. */
  due: Float32Array;
  frames: Uint8Array<ArrayBuffer>[];
  /** Where each part of a frame moves until the next one, on a coarse grid. */
  motion: {
    width: number;
    height: number;
    scale: Float32Array;
    maps: Int8Array<ArrayBuffer>;
  };
}

/**
 * A film is one file: six numbers, the moments, the sizes, the scale of each motion map, the maps
 * and then the VP9 frames themselves.
 */
export function readReel(buffer: ArrayBuffer): ReelData {
  const head = new Uint32Array(buffer, 0, 6);
  const [count = 0, width = 0, height = 0, group = 1, across = 1, down = 1] = head;
  let offset = 24;
  const due = new Float32Array(buffer, offset, count);
  offset += count * 4;
  const sizes = new Uint32Array(buffer, offset, count);
  offset += count * 4;
  const scale = new Float32Array(buffer, offset, count);
  offset += count * 4;
  const maps = new Int8Array(buffer, offset, count * across * down * 2);
  offset += maps.length;
  const frames = Array.from(sizes, (size) => {
    const frame = new Uint8Array(buffer, offset, size);
    offset += size;
    return frame;
  });
  return {
    width,
    height,
    group,
    due,
    frames,
    motion: { width: across, height: down, scale, maps },
  };
}

/** Position in frames, with the part between two frames, at progress `t`. */
export function placeAt(due: ArrayLike<number>, t: number): number {
  let low = 0;
  let high = due.length - 1;
  if (t <= 0) return 0;
  if (t >= 1) return high;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if ((due[middle] ?? 0) <= t) low = middle;
    else high = middle;
  }
  const from = due[low] ?? 0;
  const way = (due[high] ?? 1) - from;
  return low + (way > 0 ? clamp((t - from) / way) : 0);
}

/** Pictures kept on the graphics chip per film. One picture in 1280 × 720 takes 1.4 MB. */
const KEPT = 9;
/** Pictures of a film that waits for its turn. */
const WAITING = 2;

interface Shot {
  picture: Picture;
  index: number;
}

/** Two neighbouring frames, the way between them and the movement from one to the other. */
export interface View {
  a: Picture;
  b: Picture;
  mix: number;
  /** Motion map and what its full value means, as shares of the picture. */
  motion: { map: WebGLTexture; x: number; y: number } | null;
  /** By how many frames the view is off while the right frames are still on their way. */
  off: number;
}

/**
 * A film that follows the scroll position in both directions. Frames are decoded just in time and
 * stay on the graphics chip; a ring of few pictures is enough, because scrolling moves on evenly.
 */
export class Reel {
  private data: ReelData | null = null;
  private loading: Promise<void> | null = null;
  private readonly shots = new Map<number, Shot>();
  private readonly ordered = new Set<number>();
  private at = 0;
  private speed = 0;
  /** The picture on screen is only a stand-in for the right one. */
  private waiting = false;
  private map: WebGLTexture | null = null;
  private mapped = -1;
  /** Counts how often the film was put away, so that late frames find no home. */
  private turn = 0;

  constructor(
    private readonly textures: Textures,
    private readonly projector: Projector,
    private readonly url: string,
    /** Called when a frame has arrived that may improve the picture. */
    private readonly onFrame: () => void,
  ) {}

  get size() {
    return this.data ? { width: this.data.width, height: this.data.height } : null;
  }

  load(): Promise<void> {
    this.loading ??= fetch(this.url)
      .then((response) => {
        if (!response.ok) throw new Error(`${this.url}: ${response.status}`);
        return response.arrayBuffer();
      })
      .then((buffer) => {
        this.data = readReel(buffer);
        this.onFrame();
      })
      .catch(() => {
        this.loading = null;
      });
    return this.loading;
  }

  /**
   * Moves the film to progress `t` and returns the two pictures around it with their mixture, or
   * null as long as nothing has been decoded.
   */
  seek(t: number): View | null {
    const { data } = this;
    if (!data) {
      void this.load();
      return null;
    }
    const at = placeAt(data.due, t);
    const step = at - this.at;
    // A jump is a cut and not a quick movement.
    this.speed = Math.abs(step) > data.group * 4 ? 0 : this.speed * 0.5 + step * 0.5;
    this.at = at;
    this.order();
    const low = Math.floor(at);
    const a = this.shots.get(low);
    const b = this.shots.get(Math.min(data.frames.length - 1, low + 1));
    this.waiting = !a || !b;
    if (a && b) {
      const scale = data.motion.scale[low] ?? 0;
      // Upright films are a strip of the wide picture, the shares count for the wide one.
      const strip = ((16 / 9) * data.height) / data.width;
      const motion = { map: this.mapOf(data, low), x: scale * strip, y: scale };
      return { a: a.picture, b: b.picture, mix: at - low, motion, off: 0 };
    }
    let best: Shot | null = null;
    for (const shot of this.shots.values())
      if (!best || Math.abs(shot.index - at) < Math.abs(best.index - at)) best = shot;
    if (!best) return null;
    return { a: best.picture, b: best.picture, mix: 0, motion: null, off: best.index - at };
  }

  /** Whether at least one picture of the film can be shown. */
  get started() {
    return this.shots.size > 0;
  }

  /** Keeps only the pictures at which a neighbouring scene begins. */
  wait() {
    if (this.shots.size <= WAITING || this.ordered.size) return;
    const near = [...this.shots.values()].sort(
      (a, b) => Math.abs(a.index - this.at) - Math.abs(b.index - this.at),
    );
    for (const shot of near.slice(WAITING)) {
      this.textures.free(shot.picture);
      this.shots.delete(shot.index);
    }
  }

  /** Gives the memory back. The compressed film stays, so coming back is quick. */
  rest() {
    this.turn += 1;
    for (const { picture } of this.shots.values()) this.textures.free(picture);
    this.shots.clear();
    this.ordered.clear();
    this.speed = 0;
  }

  /** The motion map of a frame. One texture serves them all, because only one is drawn at a time. */
  private mapOf(data: ReelData, index: number): WebGLTexture {
    const { width, height, maps } = data.motion;
    this.map ??= this.textures.map(width, height);
    if (this.mapped !== index) {
      const size = width * height * 2;
      this.textures.fillMap(
        this.map,
        width,
        height,
        maps.subarray(index * size, (index + 1) * size),
      );
      this.mapped = index;
    }
    return this.map;
  }

  private missing(index: number) {
    return !this.shots.has(index) && !this.ordered.has(index);
  }

  private feed(index: number) {
    const { data } = this;
    if (!data) return;
    this.ordered.add(index);
    const key = index % data.group === 0;
    const lost = () => {
      this.ordered.delete(index);
    };
    this.projector.show(data.frames[index]!, key, index, this.keep, lost);
  }

  private order() {
    const { data } = this;
    if (!data || this.projector.busy > 10) return;
    const { group } = data;
    const last = data.frames.length - 1;
    const low = Math.floor(this.at);
    const quick = Math.abs(this.speed);
    if (quick > group * 0.7) {
      // Too quick for every frame: only complete pictures, a little ahead of the movement.
      const key = clamp(
        Math.round((this.at + this.speed * 2) / group),
        0,
        Math.floor(last / group),
      );
      if (this.missing(key * group)) {
        this.feed(key * group);
        return;
      }
    }
    if (this.speed >= 0) {
      const end = Math.min(last, low + 2 + Math.ceil(quick * 2.5));
      let from = low;
      while (from <= end && !this.missing(from)) from += 1;
      if (from > end) return;
      // Goes on where the decoder stands, or from the complete picture before.
      let next = from;
      while (next % group && !this.projector.follows(this.keep, next)) next -= 1;
      for (let count = 0; next <= end && count < 14; count += 1, next += 1) this.feed(next);
      return;
    }
    // Backwards a group is needed as a whole; the one before it follows in good time.
    const here = Math.floor(Math.min(last, low + 1) / group);
    for (const g of [here, Math.floor(low / group), Math.floor(low / group) - 1]) {
      if (g < 0) continue;
      const first = g * group;
      const end = Math.min(last, first + group - 1);
      if (g < Math.floor(low / group) && low - first > group + 4) continue;
      let gap = false;
      for (let i = first; i <= end; i += 1) if (i <= low + 1 && this.missing(i)) gap = true;
      if (!gap) continue;
      for (let i = first; i <= end; i += 1) this.feed(i);
      return;
    }
  }

  private readonly keep = async (frame: VideoFrame, index: number) => {
    const { data, turn } = this;
    // Frames that the film has passed already need not go to the graphics chip.
    const passed = this.speed > 0 ? index < this.at - 1 : this.speed < 0 && index > this.at + 2;
    const old = this.shots.size < KEPT ? null : this.spare(index);
    if (!data || this.shots.has(index) || (passed && !this.waiting) || old === undefined) {
      this.ordered.delete(index);
      return frame.close();
    }
    const picture = await this.textures.frame(frame, old?.picture ?? null).catch(() => null);
    this.ordered.delete(index);
    if (!picture) return;
    if (turn !== this.turn || this.shots.has(index)) return this.textures.free(picture);
    this.shots.set(index, { picture, index });
    if (this.waiting) this.onFrame();
  };

  /** The picture that is needed least, if the new one is needed more. */
  private spare(index: number): Shot | undefined {
    // Pictures behind the movement count as farther away.
    const cost = (i: number) => {
      const away = i - this.at;
      return Math.abs(away) + (away * this.speed < 0 ? 4 : 0);
    };
    let worst: Shot | undefined;
    for (const shot of this.shots.values())
      if (!worst || cost(shot.index) > cost(worst.index)) worst = shot;
    if (!worst || cost(worst.index) < cost(index)) return undefined;
    this.shots.delete(worst.index);
    return worst;
  }
}
