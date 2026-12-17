import { Painter, type Answer, type Order } from "./painter";

export type { Stretch } from "./painter";

/** Wide windows see the board in a film, upright ones turn to it in a still of the platform. */
const WIDE_ONLY = ["board"];
const UPRIGHT_ONLY = ["platform", "platform-shut"];
/** On small windows the house is taller, so that every skill gets a window of its own. */
const TALLER = ["facade", "facade-lit"];

export interface Pictures {
  send: (order: Order, transfer?: Transferable[]) => void;
}

/**
 * Starts the painter on a canvas, in a thread of its own where the browser can do that. `onAnswer`
 * hears when the first picture stands, or that this browser cannot play the films.
 */
export function startPictures(
  canvas: HTMLCanvasElement,
  onAnswer: (answer: Answer) => void,
  signal: AbortSignal,
): Pictures {
  const films = JSON.parse(canvas.dataset.films ?? "{}") as Record<string, string>;
  const phone = innerWidth < 800;
  const pictures = JSON.parse(canvas.dataset.pictures ?? "{}") as Record<string, string>;
  const narrow = innerWidth / innerHeight < 0.62;
  const upright = phone || innerWidth <= innerHeight;
  const place = (url: string, small: boolean) =>
    new URL(small ? url.replace(".bin", "-phone.bin") : url, location.href).href;
  const unused = upright ? WIDE_ONLY : UPRIGHT_ONLY;
  const start = {
    type: "start" as const,
    films: Object.fromEntries(
      Object.entries(films)
        .filter(([name]) => !upright || !WIDE_ONLY.includes(name))
        .map(([name, url]) => [name, place(url, narrow)]),
    ),
    pictures: Object.fromEntries(
      Object.entries(pictures)
        .filter(([name]) => !unused.includes(name))
        .map(([name, url]) => [name, place(url, phone && TALLER.includes(name))]),
    ),
    phone,
    upright,
  };
  if ("transferControlToOffscreen" in canvas) {
    const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    worker.addEventListener("message", (event: MessageEvent<Answer>) => onAnswer(event.data));
    worker.addEventListener("error", () => onAnswer({ type: "unable" }));
    signal.addEventListener("abort", () => worker.terminate());
    const surface = canvas.transferControlToOffscreen();
    worker.postMessage({ ...start, canvas: surface }, [surface]);
    return { send: (order, transfer = []) => worker.postMessage(order, transfer) };
  }
  const painter = new Painter(onAnswer);
  signal.addEventListener("abort", () => painter.stop());
  void painter.take({ ...start, canvas });
  return { send: (order) => void painter.take(order) };
}
