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
  /** Where the screenshots of the projects stand, in CSS pixels. */
  slots: Partial<Record<string, Box>>;
  pointer: readonly [number, number];
  /** 1 while the pointer is over the train window. */
  hover: number;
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
  bright?: boolean;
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

/**
 * A film at rest: the sharp still of the same view fades in over it and then stands alone.
 */
function settle(stage: Stage, film: string, t: number, still: string, look: Look, alpha: number) {
  if (alpha < 1 || !stage.sizeOf(still)) stage.film(film, t, stage.cover, look);
  stage.picture(still, stage.cover, { ...look, alpha });
}

/** A film that simply follows the scrolling. */
const leg = (name: string, from = 0, to = 1): Scene => ({
  films: [[name, from, to]],
  paint: (stage, p) => stage.film(name, mix(from, to, way(p, 0.015, 0.985)), stage.cover, PLAIN),
});

/* ---- 05:20 the tyre ---- */

const TYRE = ["tyre-bead", "tyre-carcass", "tyre-belt", "tyre-tread"] as const;

function paintTyre(stage: Stage, p: number, mood: Mood) {
  const { width, height, cover } = stage;
  const rise = up(p, 0.07, 0.25) - up(p, 0.9, 0.99);
  const apart = up(p, 0.28, 0.46) - up(p, 0.8, 0.9);
  const dim = rise * 0.76;
  settle(stage, "press", 1, "press", { shade: [TOP, 0.3, 0], dim }, way(p, 0, 0.03));
  if (rise <= 0) return;
  const tall = mood.phone ? height * 0.2 : Math.min(height * 0.37, width * 0.26);
  const fromX = cover.x + cover.width * 0.415;
  const fromY = cover.y + cover.height * 0.69;
  // The tread lies in front as long as the tyre is closed.
  for (let i = 0; i < 4; i += 1) {
    const x = mood.phone
      ? width / 2 + ((i % 2) - 0.5) * width * 0.46 * apart
      : width / 2 + (i - 1.5) * width * 0.225 * apart;
    const y = mood.phone
      ? height * 0.53 + (Math.floor(i / 2) - 0.5) * height * 0.33 * apart
      : height * 0.49;
    const size = tall * mix(0.3, 1, rise);
    const cx = mix(fromX, x, rise);
    const cy = mix(fromY, y, rise);
    stage.sprite(TYRE[i]!, cx, cy, size, {
      alpha: clamp(rise * 4 - 0.3) * (i === 3 ? 1 : clamp(apart * 6)),
    });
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
const FAR = 2.7;

/** How far the train has come, counted in worlds: it stands at whole numbers. */
export function trainAt(p: number, count = WORLDS.length): number {
  const u = clamp(p) * count;
  const k = Math.min(count - 1, Math.floor(u));
  const s = u - k;
  if (s > 1 - LEAVE && k < count - 1) return k + soft((s - 1 + LEAVE) / (2 * LEAVE));
  if (s < LEAVE && k > 0) return k - 1 + soft((s + LEAVE) / (2 * LEAVE));
  return k;
}

/** How far the screenshot of a scene has opened at position `s` within the scene. */
export const openAt = (s: number) => up(s, 0.23, 0.36) - up(s, 0.68, 0.78);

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
  const at = trainAt(p);
  const speed = trainAt(p + mood.step) - at;
  const far = FAR * clip.width;
  // Half of the way during one frame, like the shutter of a film camera.
  const blur = clamp(Math.abs(speed) * FAR * 0.5, 0, 0.16);
  const u = clamp(p) * count;
  const index = Math.min(count - 1, Math.floor(u));
  const s = u - index;

  // The land between two worlds.
  const gap = Math.floor(at);
  if (at > gap) {
    const from = clip.x + (gap - at) * far + clip.width * 0.98;
    const width = far - clip.width * 0.96;
    const tunnel = gap === count - 2;
    const name = tunnel ? "world-tunnel" : "valley";
    const copies = width / (clip.height * (tunnel ? 16 / 9 : 21 / 9));
    stage.picture(
      name,
      { x: from, y: clip.y, width, height: clip.height },
      { part: [gap * 0.37, 0, copies, 1], blur: blur / (width / clip.width), clip },
    );
  }
  for (const k of [gap, gap + 1]) {
    const world = WORLDS[k];
    if (!world) continue;
    const x = clip.x + (k - at) * far;
    if (x > clip.x + clip.width * 1.3 || x < clip.x - clip.width * 1.3) continue;
    paintWorld(stage, world, { ...clip, x }, clip, at === k ? 0 : blur, k === index ? s : 0, mood);
  }
  // Masts close to the track pass much quicker.
  if (at > gap)
    for (const place of [0.38, 0.56, 0.8]) {
      const x = clip.x + clip.width / 2 + (gap + place - at) * far * 1.9;
      const width = clip.width * 0.035 + blur * clip.width * 0.9;
      stage.picture(
        "valley",
        { x: x - width / 2, y: clip.y, width, height: clip.height },
        { dim: 1, alpha: mix(0.95, 0.5, blur / 0.16), feather: [0.4, 0.4], clip },
      );
    }
  if (!mood.phone) stage.cutOut("train", frame, {}, PANE);
  stage.veil([TOP, 0, 0], NIGHT);
}

function paintWorld(
  stage: Stage,
  world: World,
  box: Box,
  clip: Box,
  blur: number,
  s: number,
  mood: Mood,
) {
  const change =
    world.id === "agenten" ? mood.released : world.id === "blockhaus" ? up(s, 0.12, 0.3) : 0;
  const words = mood.phone ? 0 : 0.86;
  // Beyond its edges a world goes on mirrored and dissolves in the land.
  const side = blur > 0 || box.x !== clip.x ? 0.32 : 0;
  const wide: Box = {
    ...box,
    x: box.x - box.width * side,
    width: box.width * (1 + side * 2),
  };
  const size = stage.sizeOf(world.front);
  const scale = size ? Math.max(box.width / size.width, box.height / size.height) : 1;
  const w = size ? box.width / (size.width * scale) : 1;
  const h = size ? box.height / (size.height * scale) : 1;
  const part = [
    (1 - w) * world.focus[0] - w * side,
    (1 - h) * world.focus[1],
    w * (1 + side * 2),
    h,
  ] as const;
  const look: Look = {
    part,
    blur: blur / (1 + side * 2),
    feather: side ? [0.16, 0.16] : [0, 0],
    shade: [0, 0, words],
    clip,
  };
  const front = (extra: Look = {}) =>
    world.other
      ? stage.pair(world.front, world.other, { blend: change }, wide, { ...look, ...extra })
      : stage.picture(world.front, wide, { ...look, ...extra });
  const slot = mood.slots[world.id];
  const open = slot ? openAt(s) : 0;
  const hover = side ? 0 : mood.hover;
  front(hover > 0.01 ? { tint: [1.5, 0.92, 0.5], dim: 0.45 * hover } : {});
  if (!slot || (open <= 0 && hover <= 0.01)) return;
  const shot: Look = { focus: [0, 0], clip };
  if (world.shotOther) stage.pair(world.shot, world.shotOther, { slats: mood.dark }, slot, shot);
  else stage.picture(world.shot, slot, shot);
  if (open >= 1 && hover <= 0.01) return;
  stage.cells(world.front, world.other ?? null, change, clip, look, {
    region: slot,
    open,
    pointer: mood.pointer,
    strength: hover,
    size: mood.phone ? 13 : 17,
  });
}

/* ---- 08:12 the facade ---- */

/** Middle of each shop window as a share of the facade. */
const SHOPS = [0.094, 0.256, 0.743, 0.905];
/** Where the camera stops: scroll positions of the four shops and of the whole front. */
export const CITY = { shops: [0.1, 0.2, 0.3, 0.4], end: 0.5, front: 0.56, leave: 0.95 } as const;

/** The facade fills the whole window; beyond its edges the rows of windows go on mirrored. */
function facade(stage: Stage, left: number, width: number, bottom: number): [Box, Look["part"]] {
  const height = (width * 9) / 16;
  return [
    { x: 0, y: 0, width: stage.width, height: stage.height },
    [-left / width, (height - bottom) / height, stage.width / width, stage.height / height],
  ];
}

export function facadeView(stage: Stage, p: number, phone: boolean) {
  const { width, height, cover } = stage;
  const whole = { left: cover.x, width: cover.width, bottom: cover.y + cover.height };
  // The same size as the list of names in front of it (.j-front).
  const front = Math.min(width, ((height - 66) * 16) / 9);
  const fit = phone
    ? { left: -width * 0.65, width: width * 2.3, bottom: height }
    : { left: (width - front) / 2, width: front, bottom: height };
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

/* ---- 08:38 the lift ---- */

/**
 * Shows a film of the lift. On windows that are not as wide as the film the cabin is fitted to the
 * width, so that its doors, buttons and display stay in view; ceiling and floor are drawn out.
 */
function cabin(stage: Stage, name: string, t: number, fit: number, phone: boolean) {
  const { width, height, cover } = stage;
  const wide = phone ? cover.width : mix(cover.width, Math.max(width, cover.width * 0.78), fit);
  const box = {
    x: (width - wide) / 2,
    y: (height - (wide * 9) / 16) / 2,
    width: wide,
    height: (wide * 9) / 16,
  };
  if (box.y > 0.5) {
    const ceiling = { ...box, y: 0, height: box.y + box.height * 0.012 };
    const bottom = box.y + box.height * 0.972;
    stage.film(name, t, ceiling, { ...PLAIN, part: [0, 0, 1, 0.012] });
    stage.film(name, t, box, PLAIN);
    const floor = { ...box, y: bottom, height: height - bottom };
    stage.film(name, t, floor, { ...PLAIN, part: [0, 0.972, 1, 0.028] });
  } else stage.film(name, t, box, PLAIN);
}

/* ---- 08:52 the door ---- */

export function doorBox(stage: Stage, phone: boolean): Box {
  const { width, height, cover } = stage;
  if (phone) return { ...cover, y: height * 0.32 - cover.height / 2 };
  const wide = Math.max(width * 1.32, height * 1.78);
  return { x: 0, y: (height - (wide * 9) / 16) / 2, width: wide, height: (wide * 9) / 16 };
}

const BRIGHT: Look = { shade: [0.75, 0, 0], veil: DAY };

/* ---- all scenes in their order ---- */

/** On a small screen the camera only turns to the board: it fills the width from where it hangs. */
function turnToBoard(stage: Stage, t: number) {
  const { cover } = stage;
  const x = mix(cover.x, stage.width / 2 - cover.width * 0.7255, t);
  stage.picture("platform", { ...cover, x }, PLAIN);
}

export const SCENES: Record<string, Scene> = {
  halle: {
    films: [["press", 0, 0]],
    pictures: ["hall-dark", "hall"],
    paint: (stage, p, mood) =>
      stage.pair("hall-dark", "hall", { blend: mood.lit }, stage.cover, {
        shade: [TOP, 0.42, (mood.phone ? 0 : 0.5) * (1 - way(p, 0.5, 0.9))],
      }),
  },
  "to-press": leg("press"),
  presse: {
    films: [["press", 1, 1]],
    pictures: ["press", ...TYRE],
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
    films: [["board", 0.02, 1]],
    pictures: ["platform"],
    paint: (stage, p, mood) => {
      if (mood.phone) return turnToBoard(stage, up(p, 0.05, 0.95));
      stage.film("board", way(p, 0.015, 0.985), stage.cover, PLAIN);
    },
  },
  bahnsteig: {
    films: [["board", 1, 1]],
    pictures: ["board", "platform"],
    paint: (stage, p, mood) => {
      if (mood.phone) return turnToBoard(stage, 1);
      settle(stage, "board", 1, "board", PLAIN, way(p, 0, 0.04) - way(p, 0.96, 1));
    },
  },
  "to-train": {
    films: [
      ["board", 1, 0],
      ["boarding", 0, 1],
    ],
    pictures: ["platform"],
    paint: (stage, p, mood) => {
      const back = 0.27;
      if (p < back) {
        if (mood.phone) turnToBoard(stage, 1 - up(p, 0.01, back));
        else stage.film("board", 1 - way(p, 0.01, back), stage.cover, PLAIN);
        if (p > back * 0.6) stage.warm("boarding", 0);
        return;
      }
      const box = scaled(stage.cover, mix(1, closeness(stage), up(p, 0.72, 0.97)), stage);
      stage.film("boarding", way(p, back, 0.985), box, PLAIN);
    },
  },
  "live-ticker": {
    pictures: ["train", "valley"],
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
  "to-city": {
    films: [["city", 0, 1]],
    paint: (stage, p) => {
      const dusk = up(p, 0.62, 0.95);
      const box = scaled(stage.cover, mix(closeness(stage), 1, up(p, 0.02, 0.4)), stage);
      stage.film("city", way(p, 0.015, 0.985), box, {
        ...PLAIN,
        tint: [mix(1, 0.438, dusk), mix(1, 0.475, dusk), mix(1, 0.567, dusk)],
      });
    },
  },
  stadt: {
    films: [["city", 1, 1]],
    pictures: ["facade", "facade-lit"],
    paint: (stage, p, mood) => {
      const view = facadeView(stage, p, mood.phone);
      const [box, part] = facade(stage, view.left, view.width, view.bottom);
      stage.pair("facade", "facade-lit", { lights: mood.lights }, box, {
        part,
        shade: [TOP, 0.2, 0],
      });
    },
  },
  "to-lift": {
    films: [
      ["entrance", 0, 1],
      ["cabin", 0, 1],
    ],
    paint: (stage, p, mood) => {
      const change = 0.64;
      if (p < change) {
        stage.film("entrance", way(p, 0.01, change), stage.cover, PLAIN);
        if (p > change * 0.7) stage.warm("cabin", 0);
      } else cabin(stage, "cabin", way(p, change, 0.985), up(p, change + 0.06, 0.98), mood.phone);
    },
  },
  aufzug: {
    films: [["lift", 0, 1]],
    paint: (stage, p, mood) => cabin(stage, "lift", way(p, 0.07, 0.965), 1, mood.phone),
  },
  "to-door": {
    films: [["corridor", 0, 1]],
    bright: true,
    paint: (stage, p, mood) => {
      const t = way(p, 0.015, 0.985);
      if (p < 0.3) return cabin(stage, "corridor", t, 1 - up(p, 0.04, 0.3), mood.phone);
      const box = between(stage.cover, doorBox(stage, mood.phone), up(p, 0.55, 0.97));
      stage.film("corridor", t, box, BRIGHT);
    },
  },
  tuer: {
    films: [["corridor", 1, 1]],
    pictures: ["door"],
    bright: true,
    paint: (stage, p, mood) => stage.picture("door", doorBox(stage, mood.phone), BRIGHT),
  },
  "to-table": {
    films: [["table", 0, 1]],
    bright: true,
    paint: (stage, p, mood) => {
      const box = between(doorBox(stage, mood.phone), stage.cover, up(p, 0.02, 0.55));
      stage.film("table", way(p, 0.015, 0.985), box, BRIGHT);
    },
  },
  tisch: {
    films: [["table", 1, 1]],
    pictures: ["table"],
    bright: true,
    paint: (stage, p, mood) => {
      const look: Look = {
        shade: [0.75, 1.25 * up(p, 0.15, 0.55), 0],
        dim: (mood.phone ? 0.5 : 0.3) * up(p, 0.15, 0.5),
        veil: DAY,
      };
      settle(stage, "table", 1, "table", look, way(p, 0, 0.1));
    },
  },
};
