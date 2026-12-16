import { clamp, frameAt } from "./math";

interface Reel {
  due: Float32Array;
  frames: Blob[];
}

const reels = new Map<string, Promise<Reel>>();

/**
 * A film is one file: the number of frames, the moment each frame is due (quick moves get more
 * scrolling), the size of each frame and then the WebP pictures themselves.
 */
async function loadReel(url: string): Promise<Reel> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Film ${url}: ${response.status}`);
  const buffer = await response.arrayBuffer();
  const count = new DataView(buffer).getUint32(0, true);
  const due = new Float32Array(buffer.slice(4, 4 + count * 4));
  const sizes = new Uint32Array(buffer.slice(4 + count * 4, 4 + count * 8));
  let offset = 4 + count * 8;
  const frames = Array.from(sizes, (size) => {
    const blob = new Blob([buffer.slice(offset, offset + size)], { type: "image/webp" });
    offset += size;
    return blob;
  });
  return { due, frames };
}

/** Paints the frame that belongs to the scroll position; the nearest one until it has arrived. */
export class Film {
  private images: (HTMLImageElement | undefined)[] = [];
  private due: Float32Array | null = null;
  private drawn = -1;
  private wanted = 0;
  private started = false;
  private readonly range: readonly [number, number];

  constructor(private readonly canvas: HTMLCanvasElement) {
    const [from = 0, to = 1] = (canvas.dataset.range ?? "0,1").split(",").map(Number);
    this.range = [from, to];
  }

  async start() {
    if (this.started) return;
    this.started = true;
    const phone = innerWidth < 800;
    const url = phone ? this.canvas.dataset.phone : this.canvas.dataset.film;
    if (!url) return;
    if (phone) [this.canvas.width, this.canvas.height] = [580, 900];
    if (!reels.has(url)) reels.set(url, loadReel(url));
    let reel: Reel;
    try {
      reel = await reels.get(url)!;
    } catch {
      // Without the film the still picture behind the canvas stays.
      reels.delete(url);
      return;
    }
    this.due = reel.due;
    // Coarse to fine, so that scrolling works before every frame is ready.
    const order = new Set([0, reel.frames.length - 1]);
    for (const step of [16, 8, 4, 2, 1])
      for (let index = 0; index < reel.frames.length; index += step) order.add(index);
    const queue = [...order];
    const next = () => {
      const index = queue.shift();
      const blob = index === undefined ? undefined : reel.frames[index];
      if (index === undefined || !blob) return;
      const image = new Image();
      image.onload = () => {
        this.images[index] = image;
        this.drawn = -1;
        this.paint(this.wanted);
        next();
      };
      image.onerror = next;
      image.src = URL.createObjectURL(blob);
    };
    for (let lane = 0; lane < 6; lane += 1) next();
  }

  paint(progress: number) {
    this.wanted = progress;
    if (!this.due) return;
    const [from, to] = this.range;
    const index = frameAt(this.due, clamp((progress - from) / (to - from)));
    if (index === this.drawn) return;
    let image: HTMLImageElement | undefined;
    for (let away = 0; away < this.due.length && !image; away += 1)
      image = this.images[index - away] ?? this.images[index + away];
    if (!image) return;
    this.canvas.getContext("2d")?.drawImage(image, 0, 0, this.canvas.width, this.canvas.height);
    this.canvas.dataset.ready = "";
    if (image === this.images[index]) this.drawn = index;
  }
}
