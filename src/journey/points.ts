import { clamp } from "./math";

type Place = [x: number, y: number];

/** The road in the film, from the front to the horizon, when the points leave it … */
const ROAD_FROM: Place[] = [
  [0.498, 1.02],
  [0.49, 0.85],
  [0.498, 0.7],
  [0.542, 0.593],
  [0.625, 0.522],
  [0.682, 0.454],
  [0.667, 0.398],
  [0.583, 0.367],
  [0.5, 0.337],
  [0.443, 0.306],
  [0.448, 0.278],
];
/** … and when they come back to it (shares of the 16:9 picture). */
const ROAD_TO: Place[] = [
  [0.507, 1.02],
  [0.504, 0.8],
  [0.515, 0.7],
  [0.554, 0.6],
  [0.648, 0.537],
  [0.726, 0.463],
  [0.716, 0.417],
  [0.648, 0.383],
  [0.533, 0.352],
  [0.44, 0.319],
  [0.45, 0.296],
];

/** Smooth curve (Catmull-Rom) from `b` to `c`. */
const curve = (a: number, b: number, c: number, d: number, t: number) =>
  b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

/**
 * The light trails of the road break into points that form one figure after the other. The figures
 * are read from `data-shapes` ("1,3|grade;…"); the same facts stand next to it as plain text. The
 * painter moves the points; here they only get their places.
 */
export function startPoints(
  root: HTMLElement,
  onForms: (forms: Float32Array[]) => void,
  signal: AbortSignal,
) {
  const field = root.querySelector<HTMLElement>("[data-shapes]");
  if (!field) return;
  const shapes = (field.dataset.shapes ?? "").split(";").map((shape) => shape.split("|"));
  const phone = innerWidth < 800;
  const count = phone ? 2600 : 5200;
  let width = 0;
  let height = 0;

  const read = (big: string, small: string): Place[] => {
    const copy = document.createElement("canvas");
    copy.width = width;
    copy.height = height;
    const pen = copy.getContext("2d", { willReadFrequently: true });
    if (!pen) return [];
    const family = getComputedStyle(field).fontFamily;
    const size = Math.min(height * 0.42, (width * 1.45) / Math.max(3, big.length));
    const line = Math.max(22, size * 0.17);
    pen.textAlign = "center";
    pen.font = `700 ${size}px ${family}`;
    pen.fillText(big, width / 2, height * 0.5);
    pen.font = `600 ${line}px ${family}`;
    pen.fillText(small, width / 2, height * 0.5 + line * 1.9);
    const { data } = pen.getImageData(0, 0, width, height);
    const places: Place[] = [];
    const step = phone ? 2 : 4;
    for (let y = 0; y < height; y += step)
      for (let x = 0; x < width; x += step)
        if ((data[(y * width + x) * 4 + 3] ?? 0) > 128) places.push([x, y]);
    if (!places.length) return [];
    return Array.from({ length: count }, (_, i) => places[(i * 7919) % places.length]!);
  };

  const prepare = () => {
    width = field.clientWidth;
    height = field.clientHeight;
    if (!width || !height) return;
    const cover = Math.max(width, (height * 16) / 9);
    const along = (path: Place[]) =>
      Array.from({ length: count }, (_, i): Place => {
        // More points in front, where the road is wide.
        const at = (i / count) ** 1.7 * (path.length - 1);
        const index = Math.floor(at);
        const [a, b, c, d] = [index - 1, index, index + 1, index + 2].map(
          (stop) => path[clamp(stop, 0, path.length - 1)]!,
        ) as [Place, Place, Place, Place];
        const bend = (axis: 0 | 1) => curve(a[axis], b[axis], c[axis], d[axis], at % 1);
        const y = bend(1);
        // Two bundles of lanes that grow narrow toward the horizon.
        const lane = (((i % 10) - 4.5) / 4.5) * 0.042 * clamp((y - 0.27) / 0.75) ** 1.4;
        return [
          width / 2 + (bend(0) + lane - 0.5) * cover,
          height / 2 + ((y - 0.5) * cover * 9) / 16,
        ];
      });
    const forms = [
      along(ROAD_FROM),
      ...shapes.map(([big = "", small = ""]) => read(big, small)),
      along(ROAD_TO),
    ].filter((form) => form.length);
    onForms(forms.map((form) => Float32Array.from(form.flat())));
  };
  void document.fonts.ready.then(() => {
    if (signal.aborted) return;
    const observer = new ResizeObserver(prepare);
    observer.observe(field);
    signal.addEventListener("abort", () => observer.disconnect());
  });
}
