import { span } from "./math";
import { onProgress } from "./progress";

/** Steamed-up glass: the pointer wipes it clear, and scrolling clears it all. */
export function startGlass(root: HTMLElement, signal: AbortSignal) {
  const canvas = root.querySelector<HTMLCanvasElement>("canvas[data-glass]");
  const host = canvas?.parentElement;
  const context = canvas?.getContext("2d");
  const steam = host?.querySelector<HTMLImageElement>("[data-steam] img, img[data-steam]");
  if (!canvas || !host || !context || !steam) return;
  const track = canvas.closest<HTMLElement>("[data-track]");
  let cleared = 0;

  const fill = () => {
    canvas.width = host.clientWidth;
    canvas.height = host.clientHeight;
    if (!steam.naturalWidth || !canvas.width) return;
    context.globalCompositeOperation = "source-over";
    context.drawImage(steam, 0, 0, canvas.width, canvas.height);
    host.dataset.ready = "";
    if (cleared) wipe(canvas.width * 0.5, canvas.height * 0.5, reach() * cleared);
  };
  const reach = () => Math.hypot(canvas.width, canvas.height) * 0.75;
  const wipe = (x: number, y: number, radius: number) => {
    const brush = context.createRadialGradient(x, y, radius * 0.35, x, y, radius);
    brush.addColorStop(0, "rgba(0, 0, 0, 0.9)");
    brush.addColorStop(1, "rgba(0, 0, 0, 0)");
    context.globalCompositeOperation = "destination-out";
    context.fillStyle = brush;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };
  host.parentElement?.addEventListener(
    "pointermove",
    (event) => {
      const box = host.getBoundingClientRect();
      if (!box.width) return;
      const scale = canvas.width / box.width;
      wipe((event.clientX - box.left) * scale, (event.clientY - box.top) * scale, 90 * scale);
    },
    { passive: true, signal },
  );
  onProgress(
    track,
    (p) => {
      const next = span(p, 0.42, 0.78);
      if (next === cleared) return;
      const back = next < cleared;
      cleared = next;
      if (back) fill();
      else wipe(canvas.width * 0.5, canvas.height * 0.5, Math.max(1, reach() * cleared));
    },
    signal,
  );
  if (steam.complete) fill();
  steam.addEventListener("load", fill, { signal });
  const observer = new ResizeObserver(fill);
  observer.observe(host);
  signal.addEventListener("abort", () => observer.disconnect());
}
