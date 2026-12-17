/** What the flaps of a cell show one after the other before they stop. */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:-";
/** Time in milliseconds in which one flap falls. */
const FALL = 88;
/** Where the hinge and the two flaps lie within a cell of the picture, as shares of the cell. */
const HINGE = 0.455;
const FLAP = { left: 0.12, right: 0.83, top: 0.14, bottom: 0.79 } as const;

interface Cell {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Blank at first, at last the letter of the text. */
  glyphs: string[];
  colour: string;
  /** Milliseconds until the first flap falls. */
  delay: number;
}

const noise = (a: number, b: number) => {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

/**
 * The split-flap board on the platform. The flaps belong to the picture; a canvas lies exactly over
 * them and lets one flap after the other fall until the letters of the page stand there.
 */
export function startFlaps(root: HTMLElement, signal: AbortSignal) {
  const board = root.querySelector<HTMLElement>("[data-flaps]");
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  if (!board || !pen) return;
  const atlas = document.createElement("canvas");
  let cells: Cell[] = [];
  let places = new Map<string, number>();
  let cell = { width: 0, height: 0 };
  let ratio = 1;
  let frame = 0;
  let began = 0;
  let shown = false;

  /** Draws every letter once, so that the moving flaps only have to be copied. */
  const prepare = () => {
    const box = board.getBoundingClientRect();
    const lines = [...board.querySelectorAll<HTMLElement>(".j-flaps")].filter(
      (line) => line.offsetWidth > 0,
    );
    ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);
    cells = lines.flatMap((line, row) => {
      const place = line.getBoundingClientRect();
      const { color } = getComputedStyle(line);
      const letters = [...line.children].map((letter) => letter.textContent ?? "");
      const width = place.width / letters.length;
      return letters.map((letter, column) => ({
        x: (place.left - box.left + column * width) * ratio,
        y: (place.top - box.top) * ratio,
        width: width * ratio,
        height: place.height * ratio,
        glyphs: [
          "",
          ...Array.from(
            { length: 2 + Math.floor(noise(row, column) * 4) },
            (_, step) => GLYPHS[Math.floor(noise(row * 31 + step, column) * GLYPHS.length)]!,
          ),
          letter,
        ],
        colour: color,
        delay: row * 60 + column * 11 + noise(column, row) * 70,
      }));
    });
    const first = cells[0];
    if (!first) return;
    cell = { width: Math.ceil(first.width), height: Math.ceil(first.height) };
    const kinds = [
      ...new Set(cells.flatMap(({ glyphs, colour }) => glyphs.map((g) => g + colour))),
    ];
    places = new Map(kinds.map((kind, index) => [kind, index * cell.width]));
    atlas.width = kinds.length * cell.width;
    atlas.height = cell.height;
    const ink = atlas.getContext("2d")!;
    const style = getComputedStyle(lines[0]!);
    const font = (size: number) => `${style.fontWeight} ${size}px ${style.fontFamily}`;
    if ("fontStretch" in ink) ink.fontStretch = "condensed";
    ink.font = font(100);
    const size = (cell.height * 0.5 * 100) / ink.measureText("H").actualBoundingBoxAscent;
    ink.font = font(size);
    ink.textAlign = "center";
    const middle = ((FLAP.left + FLAP.right) / 2) * cell.width;
    const widest = (FLAP.right - FLAP.left) * cell.width * 0.92;
    for (const { glyphs, colour } of cells)
      for (const glyph of glyphs) {
        const x = places.get(glyph + colour);
        if (!glyph || x === undefined) continue;
        ink.clearRect(x, 0, cell.width, cell.height);
        const squeeze = Math.min(1, widest / ink.measureText(glyph).width);
        ink.setTransform(squeeze, 0, 0, 1, x + middle, cell.height * (HINGE + 0.25));
        ink.fillStyle = colour;
        ink.fillText(glyph, 0, 0);
        ink.setTransform(1, 0, 0, 1, 0, 0);
        // The gap between the two flaps goes through the letter.
        const gap = Math.max(1, Math.round(cell.height * 0.035));
        ink.clearRect(x, Math.round(cell.height * HINGE - gap / 2), cell.width, gap);
      }
  };

  /** One half of a letter, as tall as the flap it stands on is to be seen. */
  const half = (item: Cell, glyph: string, upper: boolean, share: number) => {
    const from = places.get(glyph + item.colour);
    if (!glyph || from === undefined) return;
    const hinge = Math.round(cell.height * HINGE);
    const tall = upper ? hinge : cell.height - hinge;
    const y = item.y + hinge - (upper ? tall * share : 0);
    const source = [from, upper ? 0 : hinge, cell.width, tall] as const;
    pen.drawImage(atlas, ...source, Math.round(item.x), y, cell.width, tall * share);
  };

  const fall = (item: Cell, glyph: string, upper: boolean, share: number) => {
    const hinge = item.y + item.height * HINGE;
    const tall = item.height * (upper ? HINGE - FLAP.top : FLAP.bottom - HINGE) * share;
    // On its way down a flap catches the light of the lamp.
    const tone = Math.round(38 + 52 * (1 - share));
    pen.fillStyle = `rgb(${tone} ${tone - 2} ${tone - 6})`;
    const left = item.x + item.width * FLAP.left;
    pen.fillRect(left, upper ? hinge - tall : hinge, item.width * (FLAP.right - FLAP.left), tall);
    half(item, glyph, upper, share);
  };

  const draw = (time: number) => {
    let moving = false;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    for (const item of cells) {
      const { glyphs } = item;
      const way = Math.max(0, (time - item.delay) / FALL);
      const step = Math.min(Math.floor(way), glyphs.length - 1);
      const now = glyphs[step]!;
      const next = glyphs[step + 1];
      if (next === undefined) {
        half(item, now, true, 1);
        half(item, now, false, 1);
        continue;
      }
      moving = true;
      if (way === 0) continue;
      const turn = Math.cos((way - step) * Math.PI);
      half(item, next, true, 1);
      half(item, now, false, 1);
      if (turn > 0) fall(item, now, true, turn);
      else fall(item, next, false, -turn);
    }
    return moving;
  };

  const play = (now: number) => {
    began ||= now;
    frame = draw(now - began) ? requestAnimationFrame(play) : 0;
  };
  const rest = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    began = 0;
  };

  const watch = new MutationObserver(() => {
    const live = board.classList.contains("on");
    if (live === shown) return;
    shown = live;
    rest();
    if (!live) return;
    prepare();
    frame = requestAnimationFrame(play);
  });
  watch.observe(board, { attributes: true, attributeFilter: ["class"] });
  const size = new ResizeObserver(() => {
    if (!shown) return;
    rest();
    prepare();
    draw(Infinity);
  });
  board.append(canvas);
  board.dataset.drawn = "";
  size.observe(board);
  signal.addEventListener("abort", () => {
    watch.disconnect();
    size.disconnect();
    rest();
    canvas.remove();
    delete board.dataset.drawn;
  });
}
