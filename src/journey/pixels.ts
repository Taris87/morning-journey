import { clamp, ease, noise, span } from "./math";
import { onProgress } from "./progress";

const RADIUS = 170;

/**
 * A picture that falls apart into pixels. Around the pointer the pixels fly outward and show what
 * lies behind; when the pointer leaves, they return to their place. With `data-region` (left, top,
 * right, bottom as shares) scrolling opens that part as well, so it needs no pointer.
 */
class PixelField {
  private readonly canvas: HTMLCanvasElement;
  private readonly context: CanvasRenderingContext2D | null;
  private readonly area: HTMLElement;
  private readonly region: number[] | null;
  private source: HTMLCanvasElement | null = null;
  private width = 0;
  private height = 0;
  private readonly cell = innerWidth < 800 ? 13 : 17;
  private x = 0;
  private y = 0;
  private strength = 0;
  private inside = false;
  private open = 0;
  private frame = 0;

  constructor(
    private readonly host: HTMLElement,
    signal: AbortSignal,
  ) {
    this.canvas = host.querySelector("canvas")!;
    this.context = this.canvas.getContext("2d");
    const wide = innerWidth >= 800;
    const region = (wide ? host.dataset.region : host.dataset.regionPhone)?.split(",").map(Number);
    this.region = region?.length === 4 ? region : null;
    const area = host.closest<HTMLElement>("[data-q]") ?? host;
    this.area = area;
    // A switch in the scene may have changed the picture.
    area.addEventListener(
      "journeystate",
      () => {
        this.source = null;
        if (this.open || this.strength) this.wake();
      },
      { signal },
    );
    area.addEventListener("pointermove", (event) => this.point(event), { passive: true, signal });
    area.addEventListener("pointerdown", (event) => this.point(event), { passive: true, signal });
    for (const end of ["pointerleave", "pointercancel"])
      area.addEventListener(end, () => this.leave(), { signal });
    area.addEventListener(
      "pointerup",
      (event) => {
        if (event.pointerType !== "mouse") this.leave();
      },
      { signal },
    );
    onProgress(
      area,
      (q) => {
        const open = this.region ? span(q, 0.36, 0.54) - span(q, 0.84, 0.94) : 0;
        if (open === this.open) return;
        this.open = open;
        this.wake();
      },
      signal,
    );
    new ResizeObserver(() => {
      this.source = null;
      if (this.open || this.strength) this.wake();
    }).observe(host);
    signal.addEventListener("abort", () => cancelAnimationFrame(this.frame));
  }

  private point(event: PointerEvent) {
    const box = this.host.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (!this.inside) [this.x, this.y] = [x, y];
    this.target = [x, y];
    this.inside = x > 0 && y > 0 && x < box.width && y < box.height;
    this.wake();
  }
  private target: [number, number] = [0, 0];

  private leave() {
    this.inside = false;
    this.wake();
  }

  private wake() {
    if (!this.frame) this.frame = requestAnimationFrame(() => this.draw());
  }

  /** The picture in front: the one for the state of the scene, or the first one. */
  private get image(): HTMLImageElement | null {
    const state = this.area.dataset.state;
    return (
      (state && this.host.querySelector<HTMLImageElement>(`img[data-front="${state}"]`)) ||
      this.host.querySelector<HTMLImageElement>("img[data-front]")
    );
  }

  /** The picture as the page shows it (object-fit: cover), at the size of the field. */
  private prepare(): boolean {
    if (this.source) return true;
    const image = this.image;
    if (!image) return false;
    if (!image.complete || !image.naturalWidth) {
      image.addEventListener("load", () => this.wake(), { once: true });
      return false;
    }
    this.width = this.host.clientWidth;
    this.height = this.host.clientHeight;
    if (!this.width || !this.height) return false;
    const copy = document.createElement("canvas");
    copy.width = this.canvas.width = this.width;
    copy.height = this.canvas.height = this.height;
    const { naturalWidth: w, naturalHeight: h } = image;
    const scale = Math.max(this.width / w, this.height / h);
    const [px = 50, py = 50] = getComputedStyle(image)
      .objectPosition.split(" ")
      .map((part) => parseFloat(part));
    const dx = (this.width - w * scale) * (px / 100);
    const dy = (this.height - h * scale) * (py / 100);
    copy.getContext("2d")?.drawImage(image, dx, dy, w * scale, h * scale);
    this.source = copy;
    return true;
  }

  private draw() {
    this.frame = 0;
    const { context, cell } = this;
    if (!context) return;
    this.strength += ((this.inside ? 1 : 0) - this.strength) * (this.inside ? 0.16 : 0.1);
    if (!this.inside && this.strength < 0.01) this.strength = 0;
    this.x += (this.target[0] - this.x) * 0.22;
    this.y += (this.target[1] - this.y) * 0.22;
    const idle = !this.strength && !this.open;
    this.host.toggleAttribute("data-pixelated", !idle);
    if (idle || !this.prepare() || !this.source) return;

    context.globalAlpha = 1;
    context.clearRect(0, 0, this.width, this.height);
    context.drawImage(this.source, 0, 0);
    const columns = Math.ceil(this.width / cell);
    const rows = Math.ceil(this.height / cell);
    const [rl = 0, rt = 0, rr = 0, rb = 0] = this.region ?? [];
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const left = column * cell;
        const top = row * cell;
        const mx = left + cell / 2;
        const my = top + cell / 2;
        let away = 0;
        let dx = mx - this.x;
        let dy = my - this.y;
        const distance = Math.hypot(dx, dy) || 1;
        const random = noise(column, row);
        if (this.strength && distance < RADIUS) {
          away = ease(clamp((1 - distance / RADIUS) * 1.5 - random * 0.25)) * this.strength;
          dx /= distance;
          dy /= distance;
        }
        if (this.open) {
          const u = mx / this.width;
          const v = my / this.height;
          if (u > rl && u < rr && v > rt && v < rb) {
            const part = ease(clamp(this.open * 1.8 - random * 0.8));
            if (part > away) {
              away = part;
              const angle = random * Math.PI * 2;
              dx = Math.cos(angle);
              dy = Math.sin(angle) - 0.4;
            }
          }
        }
        if (away < 0.004) continue;
        context.clearRect(left, top, cell, cell);
        if (away > 0.985) continue;
        const size = cell * (1 - away * 0.72);
        const throwing = away * (46 + random * 74);
        context.globalAlpha = 1 - away * 0.75;
        context.drawImage(
          this.source,
          left,
          top,
          cell,
          cell,
          mx + dx * throwing - size / 2,
          my + dy * throwing - size / 2,
          size,
          size,
        );
        context.globalAlpha = 1;
      }
    }
    const settling =
      Math.abs(this.x - this.target[0]) + Math.abs(this.y - this.target[1]) > 0.5 ||
      (this.inside ? this.strength < 0.99 : this.strength > 0);
    if (settling) this.wake();
  }
}

export function startPixels(root: HTMLElement, signal: AbortSignal) {
  for (const host of root.querySelectorAll<HTMLElement>("[data-pixels]"))
    new PixelField(host, signal);
}
