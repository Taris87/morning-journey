import { clamp } from "../math";
import { DAY, NIGHT, type Box, type Look, type Stage } from "./stage";

/** Values that the visitor or the page changes; the painter lets them glide. */
export interface Mood {
  /** Light in the hall, approval of the agents, closed blinds: 0 or 1. */
  lit: number;
  released: number;
  dark: number;
  /** Light of the 60 windows and the 4 shops of the facade. */
  lights: Float32Array;
  /** Where the screenshots of the projects, the board and the facade stand, in CSS pixels. */
  slots: Partial<Record<string, Box>>;
  pointer: readonly [number, number];
  /** 1 while the pointer is over the train window. */
  hover: number;
  /** Pictures of projects that a click has opened or closed, and the place of that click. */
  opened: Partial<Record<string, { open: number; from: readonly [number, number] }>>;
  /** Way of the scrolling during this frame, as a share of the current track. */
  step: number;
  phone: boolean;
}

export interface Scene {
  /** Films in their order, with the progress at which they are entered and left. */
  films?: readonly (readonly [name: string, from: number, to: number])[];
  pictures?: readonly string[];
  /** Pictures that only a part of a long scene needs, the most important ones first. */
  part?: (p: number) => string[];
  paint: (stage: Stage, p: number, mood: Mood) => void;
}

const soft = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/** Eased progress of `p` between two positions. */
const up = (p: number, from: number, to: number) => soft(clamp((p - from) / (to - from)));
/** Even progress of `p` between two positions. */
const way = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: Box, b: Box, t: number): Box => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
  width: mix(a.width, b.width, t),
  height: mix(a.height, b.height, t),
});
const scaled = (box: Box, scale: number, stage: Stage): Box => {
  const x = stage.width / 2;
  const y = stage.height / 2;
  return {
    x: x + (box.x - x) * scale,
    y: y + (box.y - y) * scale,
    width: box.width * scale,
    height: box.height * scale,
  };
};

const TOP = 0.5;
const PLAIN: Look = { shade: [TOP, 0.3, 0] };
/** In the bright rooms the words are dark, so the shade is light. */
const BRIGHT: Look = { shade: [0.75, 0, 0], veil: DAY };

/**
 * A film at rest: the sharp still of the same view fades in over it and then stands alone.
 */
function settle(stage: Stage, name: string, box: Box, look: Look, alpha: number) {
  if (alpha < 1 || !stage.sizeOf(name)) stage.film(name, 1, box, look);
  stage.picture(name, box, { ...look, alpha });
}

/** A film that simply follows the scrolling. */
const leg = (name: string, from = 0, to = 1): Scene => ({
  films: [[name, from, to]],
  paint: (stage, p) => stage.film(name, mix(from, to, way(p, 0.015, 0.985)), stage.cover, PLAIN),
});

/* ---- 05:20 the tyre ---- */

const TYRE = ["tyre-bead", "tyre-carcass", "tyre-belt", "tyre-tread"] as const;

/**
 * The tyre in the press rises, turns upright and comes to the middle of the picture on film. There
 * a cut-out of the same tyre takes its place and falls into its four layers. At the end it closes
 * again and goes back into the press.
 */
function paintTyre(stage: Stage, p: number, mood: Mood) {
  const { width, height, cover } = stage;
  const flown = way(p, 0.02, 0.3) - way(p, 0.82, 0.98);
  const apart = up(p, 0.34, 0.46) - up(p, 0.69, 0.79);
  const alone = way(p, 0.315, 0.335) - way(p, 0.79, 0.805);
  const look = { ...PLAIN, dim: 0.76 * (up(p, 0.32, 0.42) - up(p, 0.71, 0.79)) };
  const film = way(p, 0, 0.02) - way(p, 0.98, 1);
  if (film < 1) stage.film("press", 1, cover, PLAIN);
  if (alone < 1) stage.film("rise", flown, cover, { ...look, alpha: film });
  stage.picture("press-empty", cover, { ...look, alpha: alone });
  const closed = way(p, 0.3, 0.315) - way(p, 0.805, 0.82);
  if (closed <= 0) return;
  // In the film the tyre ends up with this height, exactly in the middle.
  const whole = cover.height * 0.46;
  const tall = mood.phone ? height * 0.18 : Math.min(height * 0.37, width * 0.26);
  // The tread lies in front as long as the tyre is closed.
  for (let i = 0; i < 4; i += 1) {
    const x = mood.phone ? ((i % 2) - 0.5) * 0.46 : (i - 1.5) * 0.225;
    const y = mood.phone ? 0.055 + (Math.floor(i / 2) - 0.5) * 0.31 : -0.01;
    stage.sprite(
      TYRE[i]!,
      width * (0.5 + x * apart),
      height * (0.5 + y * apart),
      mix(whole, tall, apart),
      { alpha: closed * (i === 3 ? 1 : clamp(apart * 6)) },
    );
  }
}

/* ---- 07:02 the train ---- */

interface World {
  id: string;
  front: string;
  other?: string;
  shot: string;
  shotOther?: string;
  focus: readonly [number, number];
}

export const WORLDS: readonly World[] = [
  { id: "live-ticker", front: "world-ticker", shot: "shot-ticker", focus: [1, 0.46] },
  { id: "touren", front: "world-tours", shot: "shot-tours", focus: [0.5, 0.5] },
  {
    id: "agenten",
    front: "world-agents",
    other: "world-agents-on",
    shot: "shot-agents",
    focus: [0.94, 0.74],
  },
  { id: "casecobra", front: "world-kiosk", shot: "shot-casecobra", focus: [0.87, 0.62] },
  {
    id: "blockhaus",
    front: "world-cabin-fog",
    other: "world-cabin",
    shot: "shot-cabin",
    focus: [0.96, 0.6],
  },
  {
    id: "vital",
    front: "world-studio",
    shot: "shot-vital-light",
    shotOther: "shot-vital-dark",
    focus: [0.6, 0.58],
  },
  { id: "bewerbung", front: "world-tunnel", shot: "shot-application", focus: [0.5, 0.5] },
];

/** Share of a scene in which the train leaves, and in which it arrives at the next one. */
export const LEAVE = 0.19;
/** Distance from one world to the next in widths of the window. */
const FAR = 2;

/** What passes between one world and the next: it gets lighter from gap to gap. */
const LANDS = ["valley", "land-river", "land-field", "land-forest", "land-meadow", "world-tunnel"];

/**
 * Where a world meets the land, a group of trees stands close to the track and covers the seam.
 * It passes quicker than the land, just so much that it is out of sight while the train stands.
 */
const TREES = ["trees-1", "trees-2"] as const;

/** How far the train has come, counted in worlds: it stands at whole numbers. */
export function trainAt(p: number, count = WORLDS.length): number {
  const u = clamp(p) * count;
  const k = Math.min(count - 1, Math.floor(u));
  const s = u - k;
  if (s > 1 - LEAVE && k < count - 1) return k + soft((s - 1 + LEAVE) / (2 * LEAVE));
  if (s < LEAVE && k > 0) return k - 1 + soft((s + LEAVE) / (2 * LEAVE));
  return k;
}

/** How far the screenshot of a scene has opened by scrolling at position `s` within the scene. */
export const openAt = (s: number) => up(s, 0.23, 0.36) - closeAt(s);
/** Before the train leaves, the picture closes again, however it has been opened. */
const closeAt = (s: number) => up(s, 0.68, 0.78);

/** 1 while the train stands at a world, 0 while it is on its way. */
const standing = (s: number, index: number) =>
  way(s, index ? LEAVE : 0, index ? LEAVE + 0.02 : 0.02) -
  (index < WORLDS.length - 1 ? way(s, 0.98 - LEAVE, 1 - LEAVE) : 0);

/** The window is a little closer on wide screens; on others its frame stays in view. */
const closeness = (stage: Stage) => clamp((stage.width * 1.2) / stage.cover.width, 1, 1.13);

/** The clear part of the train window, as shares of the picture of the carriage. */
const PANE = [0.138, 0.234, 0.865, 0.783] as const;

export function carriage(stage: Stage) {
  const frame = scaled(stage.cover, closeness(stage), stage);
  return {
    frame,
    window: {
      x: frame.x + frame.width * 0.11,
      y: frame.y + frame.height * 0.206,
      width: frame.width * 0.78,
      height: frame.height * 0.622,
    },
  };
}

function paintTrain(stage: Stage, p: number, mood: Mood) {
  const count = WORLDS.length;
  const { frame, window } = carriage(stage);
  const clip: Box = mood.phone
    ? { x: 10, y: 106, width: stage.width - 20, height: stage.height * 0.4 }
    : window;
  const at = Math.min(trainAt(p), count - 1);
  const speed = trainAt(p + mood.step) - at;
  const far = FAR * clip.width;
  // Half of the way during one frame, like the shutter of a film camera.
  const blur = clamp(Math.abs(speed) * FAR * 0.5, 0, 0.16);
  const u = clamp(p) * count;
  const index = Math.min(count - 1, Math.floor(u));
  const s = u - index;
  const gap = Math.floor(at);
  const moving = at > gap;
  // On a wide screen the frame of the window covers the edge of a world, on a phone nothing does.
  const side = mood.phone ? 0.06 : 0;

  if (moving) {
    // The land between two worlds is one picture, from the edge of one world to the next.
    const under = 0.03;
    const x = clip.x + (gap - at) * far + clip.width * (1 + side - under);
    const width = far - clip.width * (1 + 2 * (side - under));
    const name = LANDS[gap]!;
    stage.picture(
      name,
      { x, y: clip.y, width, height: clip.height },
      { blur: blur / (width / clip.width), clip },
    );
  }
  for (const k of [gap, gap + 1]) {
    const world = WORLDS[k];
    if (!world) continue;
    const x = clip.x + (k - at) * far;
    if (Math.abs(x - clip.x) > clip.width * (1 + side)) continue;
    paintWorld(stage, world, { ...clip, x }, clip, side, moving ? blur : null, {
      ...mood,
      s: k === index ? s : 0,
      hover: k === index ? mood.hover * standing(s, index) : 0,
    });
  }
  if (moving) {
    const middle = clip.x + clip.width / 2;
    const size = Math.max(clip.width * 0.62, clip.height * 1.12);
    const reach = size / clip.width;
    const lead = mood.phone ? 0.02 + reach * 0.77 : reach * 0.88;
    for (const [seam, name] of [
      [gap - at, TREES[gap % 2]!],
      [gap + 1 - at, TREES[(gap + 1) % 2]!],
    ] as const) {
      // Within the tunnel there are no trees.
      if (seam > 0 && LANDS[gap] === "world-tunnel") continue;
      const edge = seam * FAR + (seam > 0 ? -0.5 - side : 0.5 + side);
      const x = middle + edge * (1 + lead) * clip.width;
      if (Math.abs(x - middle) > (clip.width + size) / 2) continue;
      stage.cutOut(
        name,
        { x: x - size / 2, y: clip.y + (clip.height - size) / 2, width: size, height: size },
        { clip },
      );
    }
  }
  if (!mood.phone) stage.cutOut("train", frame, {}, PANE);
  stage.veil([TOP, 0, 0], NIGHT);
}

/** One world in the window. While the train moves, `blur` is a number and the edges are soft. */
function paintWorld(
  stage: Stage,
  world: World,
  box: Box,
  clip: Box,
  side: number,
  blur: number | null,
  mood: Mood & { s: number },
) {
  const { s, hover } = mood;
  const change =
    world.id === "agenten" ? mood.released : world.id === "blockhaus" ? up(s, 0.12, 0.3) : 0;
  // Dark behind the words, as long as the world stands in the window.
  const offset = Math.abs(box.x - clip.x) / clip.width;
  const words = mood.phone ? 0 : 0.86 * (1 - clamp(offset * 2.2));
  const wide: Box = {
    ...box,
    x: box.x - box.width * side,
    width: box.width * (1 + side * 2),
  };
  const size = stage.sizeOf(world.front);
  const scale = size ? Math.max(box.width / size.width, box.height / size.height) : 1;
  const w = size ? box.width / (size.width * scale) : 1;
  const h = size ? box.height / (size.height * scale) : 1;
  // The picture never ends within the box: there is no other side of it to be seen.
  const spare = w * side;
  const part = [
    clamp((1 - w) * world.focus[0], spare, Math.max(spare, 1 - w - spare)) - spare,
    (1 - h) * world.focus[1],
    w + 2 * spare,
    h,
  ] as const;
  const look: Look = {
    part,
    blur: (blur ?? 0) / (1 + side * 2),
    feather: blur === null ? [0, 0] : [0.02, 0.02],
    shade: [0, 0, words],
    clip,
  };
  const front = (extra: Look = {}) =>
    world.other
      ? stage.pair(world.front, world.other, { blend: change }, wide, { ...look, ...extra })
      : stage.picture(world.front, wide, { ...look, ...extra });
  const slot = mood.slots[world.id];
  // Whoever has opened or closed the picture with a click decides; otherwise the scrolling does.
  const own = mood.opened[world.id];
  const open = !slot
    ? 0
    : own
      ? own.open * Math.min(standing(s, WORLDS.indexOf(world)), 1 - closeAt(s))
      : openAt(s);
  front(hover > 0.01 ? { tint: [1.5, 0.92, 0.5], dim: 0.45 * hover } : {});
  if (!slot || (open <= 0 && hover <= 0.01)) return;
  const shot: Look = { focus: [0, 0], clip };
  if (world.shotOther) stage.pair(world.shot, world.shotOther, { slats: mood.dark }, slot, shot);
  else stage.picture(world.shot, slot, shot);
  if (open >= 1 && hover <= 0.01) return;
  stage.cells(world.front, world.other ?? null, change, wide, look, {
    region: slot,
    open,
    from: own ? own.from : null,
    pointer: mood.pointer,
    reach: LENS,
    strength: hover,
    size: mood.phone ? 13 : 12,
  });
}

/** Radius in CSS pixels in which the pointer looks behind the picture. */
const LENS = 78;

/* ---- 08:12 the facade ---- */

/** Middle of each shop window as a share of the facade. */
const SHOPS = [0.094, 0.256, 0.743, 0.905];
/** Where the camera stops: scroll positions of the four shops and of the whole front. */
export const CITY = { shops: [0.1, 0.2, 0.3, 0.4], end: 0.5, front: 0.56, leave: 0.95 } as const;

/** Height of the taller facade for phones, counted in heights of the other one. */
const TALL = 1.4104;

/** The facade fills the window; beyond its edges the windows go on mirrored, and the street drawn out. */
function paintFacade(stage: Stage, p: number, mood: Mood) {
  const { left, width, bottom } = facadeView(stage, p, mood);
  const tall = mood.phone;
  const size = (width * 9) / 16;
  const add = tall ? TALL - 1 : 0;
  const part = (from: number, share: number): Look["part"] => [
    -left / width,
    (from + add) / (1 + add),
    stage.width / width,
    share / (1 + add),
  ];
  const draw = (y: number, height: number, from: number, share: number) =>
    stage.pair(
      "facade",
      "facade-lit",
      { lights: mood.lights, tall },
      { x: 0, y, width: stage.width, height },
      { part: part(from, share), shade: [TOP, 0.2, 0] },
    );
  const end = Math.min(stage.height, bottom);
  draw(0, end, 1 - bottom / size, end / size);
  if (end < stage.height) draw(end - 1, stage.height - end + 1, 0.985, 0.014);
}

export function facadeView(stage: Stage, p: number, { phone, slots }: Mood) {
  const { width, height, cover } = stage;
  const whole = { left: cover.x, width: cover.width, bottom: cover.y + cover.height };
  // Exactly behind the names that stand in its windows (.j-front).
  const front = slots.facade ?? { ...whole, x: whole.left, y: cover.y, height: cover.height };
  const fit = { left: front.x, width: front.width, bottom: front.y + front.height };
  const shop = (index: number) => {
    const wide = phone ? width * 2.9 : width * 2.05;
    const aim = phone ? 0.5 : index < 2 ? 0.26 : 0.74;
    const left = aim * width - SHOPS[index]! * wide;
    return {
      left: clamp(left, width - wide, 0),
      width: wide,
      bottom: phone ? height - 372 : height,
    };
  };
  const stops = [whole, shop(0), shop(1), shop(2), shop(3), fit, whole];
  const marks: [number, number][] = [
    [0.02, 0.1],
    [0.17, 0.21],
    [0.27, 0.31],
    [0.37, 0.41],
    [CITY.end - 0.01, CITY.front + 0.02],
    [CITY.leave, 1],
  ];
  let view = stops[0]!;
  marks.forEach(([from, to], index) => {
    const t = up(p, from, to);
    const next = stops[index + 1]!;
    view = {
      left: mix(view.left, next.left, t),
      width: mix(view.width, next.width, t),
      bottom: mix(view.bottom, next.bottom, t),
    };
  });
  return view;
}

/* ---- 08:52 the door ---- */

export function doorBox(stage: Stage, phone: boolean): Box {
  const { width, height, cover } = stage;
  if (phone) return { ...cover, y: height * 0.32 - cover.height / 2 };
  const wide = Math.max(width * 1.32, height * 1.78);
  return { x: 0, y: (height - (wide * 9) / 16) / 2, width: wide, height: (wide * 9) / 16 };
}

/* ---- all scenes in their order ---- */

/** The flaps of the board in the still of the platform, as shares of the picture. */
const FLAPS = { x: 0.61504, y: 0.24389, width: 0.23242 } as const;
/** The part of the platform around the board that exists as a sharper picture. */
const NEAR = { x: 0.4, y: 0, width: 0.6, height: 0.66 } as const;

/** Place of the platform in which the flaps lie exactly behind the letters of the page. */
function behindLetters(stage: Stage, { slots }: Mood): Box {
  const { board } = slots;
  if (!board) return stage.cover;
  const width = board.width / FLAPS.width;
  const height = (width * 9) / 16;
  return { x: board.x - FLAPS.x * width, y: board.y - FLAPS.y * height, width, height };
}

/**
 * The camera stands on the platform, turns to the board and comes a little closer. Nothing else
 * moves; only the flaps that stood open fall shut on the way.
 */
function turnToBoard(stage: Stage, t: number, mood: Mood) {
  const box = between(stage.cover, behindLetters(stage, mood), t);
  const look = { ...PLAIN, dim: 0.24 * t };
  stage.pair("platform", "platform-shut", { blend: up(t, 0.4, 0.85) }, box, look);
  const sharp = way(t, 0.85, 1);
  if (sharp > 0)
    stage.picture(
      "board",
      {
        x: box.x + box.width * NEAR.x,
        y: box.y + box.height * NEAR.y,
        width: box.width * NEAR.width,
        height: box.height * NEAR.height,
      },
      { ...look, alpha: sharp },
    );
}

export const SCENES: Record<string, Scene> = {
  halle: {
    films: [["press", 0, 0]],
    pictures: ["hall-dark", "hall"],
    paint: (stage, p, mood) =>
      stage.pair("hall-dark", "hall", { blend: mood.lit }, stage.cover, {
        shade: [TOP, 0.42, (mood.phone ? 0 : 0.5) * (1 - way(p, 0.5, 0.9))],
        // On a phone the words stand right in front of the lamps and the gate.
        dim: mood.phone ? 0.42 * mood.lit * (1 - way(p, 0.5, 0.9)) : 0,
      }),
  },
  "to-press": leg("press"),
  presse: {
    films: [["rise", 0, 0]],
    pictures: ["press-empty", ...TYRE],
    paint: paintTyre,
  },
  "to-gate": {
    films: [
      ["press", 1, 0],
      ["gate", 0, 0],
    ],
    paint: (stage, p) => stage.film("press", 1 - way(p, 0.02, 0.98), stage.cover, PLAIN),
  },
  tor: {
    films: [["gate", 0, 1]],
    paint: (stage, p) =>
      stage.film("gate", way(p, 0.02, 0.96), stage.cover, { shade: [TOP, 0.72, 0] }),
  },
  strasse: {
    films: [["road", 0, 1]],
    paint: (stage, p) => {
      stage.film("road", way(p, 0, 0.99), stage.cover, {
        shade: [0.62, 0.6, 0],
        dim:
          0.16 * (way(p, 0, 0.05) - way(p, 0.93, 1)) +
          0.36 * (up(p, 0.5, 0.58) - up(p, 0.88, 0.96)),
      });
      stage.points(way(p, 0.46, 0.97) * 4, clamp((p - 0.46) * 40) * clamp((0.985 - p) * 40));
    },
  },
  "to-platform": leg("platform", 0, 0.96),
  "to-board": {
    pictures: ["platform", "platform-shut", "board"],
    paint: (stage, p, mood) => turnToBoard(stage, up(p, 0.02, 0.95), mood),
  },
  bahnsteig: {
    pictures: ["platform", "platform-shut", "board"],
    paint: (stage, _, mood) => turnToBoard(stage, 1, mood),
  },
  "to-train": {
    films: [["boarding", 0, 1]],
    pictures: ["platform", "platform-shut", "board"],
    paint: (stage, p, mood) => {
      // The camera turns back to where it stood; then the train comes in.
      const back = 0.27;
      if (p < back) {
        turnToBoard(stage, 1 - up(p, 0.01, back), mood);
        if (p > back * 0.4) stage.warm("boarding", 0);
        return;
      }
      const box = scaled(stage.cover, mix(1, closeness(stage), up(p, 0.72, 0.97)), stage);
      stage.film("boarding", way(p, back, 0.985), box, PLAIN);
    },
  },
  "live-ticker": {
    pictures: ["train", ...LANDS, ...TREES],
    part: (p) => {
      const at = Math.min(WORLDS.length - 1, Math.floor(clamp(p) * WORLDS.length));
      return [at, at + 1, at - 1].flatMap((index) => {
        const world = WORLDS[index];
        return [world?.front, world?.shot, world?.other, world?.shotOther].filter(
          (name) => name !== undefined,
        );
      });
    },
    paint: paintTrain,
  },
  /**
   * The train leaves the tunnel and stops. The camera goes along the wall to the door, the door
   * opens, and the way leads out to the street in front of the house.
   */
  "to-city": {
    films: [["city", 0, 1]],
    paint: (stage, p) => {
      // The light outside ends up as blue as in the picture in which the windows light up.
      const dusk = 0.35 * up(p, 0.03, 0.2) + 0.65 * up(p, 0.55, 0.97);
      const box = scaled(stage.cover, mix(closeness(stage), 1, up(p, 0.02, 0.2)), stage);
      stage.film("city", way(p, 0.01, 0.99), box, {
        ...PLAIN,
        tint: [mix(1, 0.438, dusk), mix(1, 0.475, dusk), mix(1, 0.567, dusk)],
      });
    },
  },
  stadt: {
    films: [["city", 1, 1]],
    pictures: ["facade", "facade-lit"],
    paint: paintFacade,
  },
  "to-lift": {
    films: [
      ["entrance", 0, 1],
      ["cabin", 0, 1],
    ],
    paint: (stage, p) => {
      const change = 0.64;
      if (p < change) {
        // Outside it is still dark, inside it is bright; the words change in between (data-dawn).
        const out = 1 - up(p, 0.26, 0.37);
        const look: Look = out
          ? { shade: [TOP * out, 0.3 * out, 0] }
          : { ...BRIGHT, shade: [0.75 * up(p, 0.37, 0.5), 0, 0] };
        stage.film("entrance", way(p, 0.01, change), stage.cover, look);
        if (p > change * 0.7) stage.warm("cabin", 0);
      } else stage.film("cabin", way(p, change, 0.985), stage.cover, BRIGHT);
    },
  },
  aufzug: {
    films: [["lift", 0, 1]],
    paint: (stage, p) => stage.film("lift", way(p, 0.07, 0.965), stage.cover, BRIGHT),
  },
  "to-door": {
    films: [["corridor", 0, 1]],
    paint: (stage, p, mood) => {
      const t = way(p, 0.015, 0.985);
      const end = mood.phone ? stage.cover : doorBox(stage, false);
      stage.film("corridor", t, between(stage.cover, end, up(p, 0.55, 0.97)), BRIGHT);
    },
  },
  tuer: {
    films: [["corridor", 1, 1]],
    pictures: ["door"],
    paint: (stage, p, mood) => {
      const room = up(p, 0, 0.06) - up(p, 0.8, 0.97);
      if (!mood.phone) {
        const look: Look = { ...BRIGHT, shade: [0.75, 0, 0.8 * room] };
        return void stage.picture("door", doorBox(stage, false), look);
      }
      // The picture makes room for the words below it and comes back when they have gone.
      stage.fill(DAY);
      stage.picture("door", between(stage.cover, doorBox(stage, true), room), BRIGHT);
    },
  },
  "to-table": {
    films: [["table", 0, 1]],
    paint: (stage, p, mood) => {
      const start = mood.phone ? stage.cover : doorBox(stage, false);
      const box = between(start, stage.cover, up(p, 0.02, 0.55));
      stage.film("table", way(p, 0.015, 0.985), box, BRIGHT);
    },
  },
  tisch: {
    films: [["table", 1, 1]],
    pictures: ["table"],
    paint: (stage, p, mood) => {
      // The table makes room for the words: upwards on a phone, otherwise to the left.
      const { width, height, cover } = stage;
      const wide = Math.max(cover.width, width * 1.24);
      const tall = (wide * 9) / 16;
      const aside: Box = mood.phone
        ? { ...cover, y: cover.y - height * 0.3 }
        : { x: width - wide, y: (height - tall) / 2, width: wide, height: tall };
      stage.fill(DAY);
      settle(stage, "table", between(cover, aside, up(p, 0.1, 0.6)), BRIGHT, way(p, 0, 0.1));
    },
  },
};
