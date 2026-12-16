import { clamp, frameAt } from "./math";

interface Reel {
  width: number;
  height: number;
  /** Frames per group. A group starts with a complete picture and can be decoded on its own. */
  group: number;
  /** Moment at which each frame is due, from 0 to 1. Quick moves get more scrolling. */
  due: Float32Array;
  frames: Uint8Array<ArrayBuffer>[];
}

const reels = new Map<string, Promise<Reel>>();

/** A film is one file: four numbers, the moments, the sizes and then the VP9 frames themselves. */
export function readReel(buffer: ArrayBuffer): Reel {
  const [count = 0, width = 0, height = 0, group = 1] = new Uint32Array(buffer, 0, 4);
  const due = new Float32Array(buffer, 16, count);
  let offset = 16 + count * 8;
  const frames = Array.from(new Uint32Array(buffer, 16 + count * 4, count), (size) => {
    const frame = new Uint8Array(buffer, offset, size);
    offset += size;
    return frame;
  });
  return { width, height, group, due, frames };
}

async function fetchReel(url: string): Promise<Reel> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Film ${url}: ${response.status}`);
  return readReel(await response.arrayBuffer());
}

const loadReel = (url: string) => {
  const known = reels.get(url) ?? fetchReel(url);
  reels.set(url, known);
  known.catch(() => reels.delete(url));
  return known;
};

const CONFIG: VideoDecoderConfig = {
  codec: "vp09.00.40.08",
  colorSpace: { primaries: "bt709", transfer: "bt709", matrix: "bt709", fullRange: false },
  optimizeForLatency: true,
};

/** Whether this browser can decode the films. */
export async function canPlay(): Promise<boolean> {
  if (!("VideoDecoder" in window)) return false;
  return VideoDecoder.isConfigSupported(CONFIG).then(
    ({ supported }) => supported === true,
    () => false,
  );
}

/**
 * Plays a film with the scroll position, in both directions. Only the groups around the current
 * frame are kept as pictures; everything else stays compressed. Without a film the still picture
 * behind the canvas remains.
 */
export class Film {
  private reel: Reel | null = null;
  private decoder: VideoDecoder | null = null;
  private readonly pictures = new Map<number, ImageBitmap>();
  private readonly asked = new Set<number>();
  private drawn = -1;
  private wanted = 0;
  private forward = true;
  /** File that is playing, or empty. */
  private playing = "";
  private broken = false;
  private readonly range: readonly [number, number];

  constructor(private readonly canvas: HTMLCanvasElement) {
    const [from = 0, to = 1] = (canvas.dataset.range ?? "0,1").split(",").map(Number);
    this.range = [from, to];
  }

  private get url() {
    const upright = innerWidth / innerHeight < 0.62;
    return (upright ? this.canvas.dataset.phone : this.canvas.dataset.film) ?? "";
  }

  /** Fetches the file, so that it is there when the visitor arrives. */
  preload() {
    if (this.url) loadReel(this.url).catch(() => {});
  }

  async start() {
    const { url } = this;
    if (this.broken || this.playing === url) return;
    this.release();
    this.playing = url;
    try {
      const reel = await loadReel(url);
      if (this.playing !== url || this.reel) return;
      this.decoder = new VideoDecoder({
        output: (frame) => void this.keep(frame),
        error: () => {
          this.broken = true;
          this.release();
        },
      });
      this.decoder.configure(CONFIG);
      if (this.canvas.width !== reel.width || this.canvas.height !== reel.height) {
        this.canvas.width = reel.width;
        this.canvas.height = reel.height;
      }
      this.reel = reel;
      this.show();
    } catch {
      // Without the file the still picture stays. The next visit to this station tries again.
    }
  }

  paint(progress: number) {
    const [from, to] = this.range;
    const next = clamp((progress - from) / (to - from));
    if (next !== this.wanted) this.forward = next > this.wanted;
    this.wanted = next;
    this.show();
  }

  /** Gives the memory back once the film is far away. */
  release() {
    if (!this.playing) return;
    this.playing = "";
    if (this.decoder?.state !== "closed") this.decoder?.close();
    this.decoder = null;
    this.reel = null;
    for (const picture of this.pictures.values()) picture.close();
    this.pictures.clear();
    this.asked.clear();
    this.drawn = -1;
  }

  private async keep(frame: VideoFrame) {
    const index = frame.timestamp;
    const picture = await createImageBitmap(frame).catch(() => null);
    frame.close();
    if (!picture) return;
    if (!this.reel || !this.asked.has(Math.floor(index / this.reel.group))) return picture.close();
    this.pictures.get(index)?.close();
    this.pictures.set(index, picture);
    this.show();
  }

  /** Decodes the group of the current frame and its neighbours and forgets the others. */
  private decode(current: number) {
    const { reel, decoder } = this;
    if (!reel || decoder?.state !== "configured") return;
    const last = Math.floor((reel.frames.length - 1) / reel.group);
    const ahead = this.forward ? [0, 1, -1] : [0, -1, 1];
    const wanted = ahead.map((step) => current + step).filter((g) => g >= 0 && g <= last);
    for (const group of this.asked) {
      if (Math.abs(group - current) <= 1) continue;
      this.asked.delete(group);
      for (let i = group * reel.group; i < (group + 1) * reel.group; i += 1) {
        this.pictures.get(i)?.close();
        this.pictures.delete(i);
      }
    }
    // After a leap the waiting groups are out of date.
    if (decoder.decodeQueueSize > reel.group * 4) {
      decoder.reset();
      decoder.configure(CONFIG);
      this.asked.clear();
    }
    for (const group of wanted) {
      if (this.asked.has(group)) continue;
      this.asked.add(group);
      const end = Math.min(reel.frames.length, (group + 1) * reel.group);
      for (let index = group * reel.group; index < end; index += 1)
        decoder.decode(
          new EncodedVideoChunk({
            type: index % reel.group === 0 ? "key" : "delta",
            timestamp: index,
            data: reel.frames[index]!,
          }),
        );
      // Some decoders hold the last frames back until they are asked for them.
      decoder.flush().catch(() => {});
    }
  }

  private show() {
    const { reel } = this;
    if (!reel) return;
    const index = frameAt(reel.due, this.wanted);
    this.decode(Math.floor(index / reel.group));
    if (index === this.drawn) return;
    // Until the right frame has arrived, the nearest one stands in, but never a far one.
    let nearest = -1;
    for (const at of this.pictures.keys())
      if (nearest < 0 || Math.abs(at - index) < Math.abs(nearest - index)) nearest = at;
    if (nearest < 0 || nearest === this.drawn) return;
    if (this.drawn >= 0 && Math.abs(nearest - index) >= Math.abs(this.drawn - index)) return;
    this.canvas.getContext("2d")?.drawImage(this.pictures.get(nearest)!, 0, 0);
    this.canvas.dataset.ready = "";
    this.drawn = nearest;
  }
}
