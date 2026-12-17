import { Projector } from "./projector";
import { Reel, type View } from "./reel";
import { Textures, type Picture } from "./texture";

/** Rectangle in CSS pixels of the window. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Look {
  alpha?: number;
  /** Colour that the picture is multiplied with. */
  tint?: readonly [number, number, number];
  /** Darkness from 0 to 1 at the top, at the bottom and on the left for the words in front. */
  shade?: readonly [top: number, bottom: number, left: number];
  /** Colour of the shade; dark unless the scene is bright. */
  veil?: readonly [number, number, number];
  /** Even darkness over the whole picture. */
  dim?: number;
  /** Way of the camera during one frame, as a share of the picture: blurs along the movement. */
  blur?: number;
  /** Part of the picture that stays visible when the box has another shape. */
  focus?: readonly [number, number];
  /** Exact part of the picture instead of `focus`; beyond its edges it goes on mirrored. */
  part?: readonly [x: number, y: number, width: number, height: number];
  /** Width of the soft edges left and right as a share of the box. */
  feather?: readonly [number, number];
  /** Turns the box, in radians. */
  turn?: number;
  /** Mirrors the picture from left to right. */
  mirror?: boolean;
  /** Box outside which nothing is drawn. */
  clip?: Box;
}

const PLATE_VERTEX = `#version 300 es
in vec2 corner;
uniform vec4 box;
uniform vec2 view;
uniform float turn;
out vec2 at, screen;
void main() {
  at = corner;
  vec2 off = (corner - 0.5) * box.zw;
  float s = sin(turn), c = cos(turn);
  vec2 place = box.xy + box.zw * 0.5 + vec2(off.x * c - off.y * s, off.x * s + off.y * c);
  screen = vec2(place.x / view.x, 1.0 - place.y / view.y);
  gl_Position = vec4(place.x / view.x * 2.0 - 1.0, 1.0 - place.y / view.y * 2.0, 0.0, 1.0);
}`;

const PLATE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 at, screen;
uniform int kind;
/* Frames come as brightness and two colours (BT.709), other pictures as finished colours. */
uniform sampler2D a0, a1, a2, b0, b1, b2;
uniform bool aSplit, bSplit;
vec4 join(float y, float u, float v) {
  y = 1.16438 * (y - 0.06275);
  u -= 0.50196;
  v -= 0.50196;
  return vec4(clamp(vec3(y + 1.79274 * v, y - 0.21325 * u - 0.53291 * v, y + 2.1124 * u), 0.0, 1.0), 1.0);
}
vec4 fromA(vec2 p) {
  return aSplit ? join(texture(a0, p).r, texture(a1, p).r, texture(a2, p).r) : texture(a0, p);
}
vec4 fromB(vec2 p) {
  return bSplit ? join(texture(b0, p).r, texture(b1, p).r, texture(b2, p).r) : texture(b0, p);
}
uniform vec4 crop;
uniform vec2 grain;
uniform sampler2D motion;
uniform vec2 drift;
uniform float blend, alpha, dim, blur, crisp;
uniform vec3 tint, shade, veil;
uniform vec2 feather;
uniform float lights[64];
uniform bool tall;
uniform float slats;
out vec4 colour;

/**
 * Places in the two frames that show the same thing as uv at this moment: the motion map tells how
 * far it has come from the first frame, and how far it still has to go to the second.
 */
void trace(vec2 uv, out vec2 a, out vec2 b) {
  a = b = uv;
  if (drift == vec2(0.0)) return;
  vec2 way = texture(motion, uv).rg * drift;
  way = texture(motion, uv - way * blend).rg * drift;
  a = uv - way * blend;
  b = uv + way * (1.0 - blend);
}

/** Edges of the brightness, to give a film back the sharpness that it loses when enlarged. */
float edge(sampler2D from, vec2 uv, float here) {
  return here * 4.0 - texture(from, uv + vec2(grain.x, 0.0)).r
    - texture(from, uv - vec2(grain.x, 0.0)).r - texture(from, uv + vec2(0.0, grain.y)).r
    - texture(from, uv - vec2(0.0, grain.y)).r;
}
vec4 sharpA(vec2 p) {
  if (!aSplit) return texture(a0, p);
  float y = texture(a0, p).r;
  vec4 c = join(y, texture(a1, p).r, texture(a2, p).r);
  if (crisp > 0.0) c.rgb += clamp(edge(a0, p, y) * crisp, -0.09, 0.09);
  return c;
}
vec4 sharpB(vec2 p) {
  if (!bSplit) return texture(b0, p);
  float y = texture(b0, p).r;
  vec4 c = join(y, texture(b1, p).r, texture(b2, p).r);
  if (crisp > 0.0) c.rgb += clamp(edge(b0, p, y) * crisp, -0.09, 0.09);
  return c;
}

/* Blur along the movement. The eye sees colours less exactly, so they need fewer places. */
const float FINE = 13.0, COARSE = 5.0;
vec4 smearA(vec2 uv) {
  if (!aSplit) return texture(a0, uv);
  vec3 sum = vec3(0.0);
  for (float i = 0.5; i < FINE; i++)
    sum.x += texture(a0, uv + vec2(blur * (i / FINE - 0.5), 0.0)).r / FINE;
  for (float i = 0.5; i < COARSE; i++) {
    vec2 p = uv + vec2(blur * (i / COARSE - 0.5), 0.0);
    sum.yz += vec2(texture(a1, p).r, texture(a2, p).r) / COARSE;
  }
  return join(sum.x, sum.y, sum.z);
}
vec4 smearB(vec2 uv) {
  if (!bSplit) return texture(b0, uv);
  vec3 sum = vec3(0.0);
  for (float i = 0.5; i < FINE; i++)
    sum.x += texture(b0, uv + vec2(blur * (i / FINE - 0.5), 0.0)).r / FINE;
  for (float i = 0.5; i < COARSE; i++) {
    vec2 p = uv + vec2(blur * (i / COARSE - 0.5), 0.0);
    sum.yz += vec2(texture(b1, p).r, texture(b2, p).r) / COARSE;
  }
  return join(sum.x, sum.y, sum.z);
}

vec4 look(vec2 uv) {
  bool two = kind == 1 && blend > 0.0;
  if (abs(blur) >= 0.0012) {
    vec4 c = smearA(uv);
    return two ? mix(c, smearB(uv), blend) : c;
  }
  if (!two) return sharpA(uv);
  vec2 a, b;
  trace(uv, a, b);
  return mix(sharpA(a), sharpB(b), blend);
}

/**
 * Share of light in the window of the facade that lies at uv. The tall facade has three storeys
 * more; there the lights belong to the six columns in the middle.
 */
float lit(vec2 uv) {
  if (tall) uv.y = uv.y * 1.4104 - 0.4104;
  vec2 place = vec2((uv.x - 0.0124) / 0.08132, (uv.y - 0.0314) / 0.1466);
  if (uv.y < (tall ? -0.41 : 0.0) || uv.x < 0.0 || uv.x > 1.0) return 0.0;
  if (tall && uv.y < 0.755) {
    vec2 at = floor(place) + vec2(-3.0, 3.0);
    bool named = at.x >= 0.0 && at.x < 6.0;
    return lights[named ? int(clamp(at.y, 0.0, 7.0)) * 6 + int(at.x) : 59];
  }
  if (uv.y < 0.755) {
    int index = int(clamp(floor(place.y), 0.0, 4.0)) * 12 + int(clamp(floor(place.x), 0.0, 11.0));
    return lights[index];
  }
  if (uv.x < 0.18) return lights[60];
  if (uv.x < 0.4) return lights[61];
  if (uv.x < 0.62) return max(max(lights[60], lights[61]), max(lights[62], lights[63]));
  return uv.x < 0.83 ? lights[62] : lights[63];
}

void main() {
  vec2 uv = crop.xy + at * crop.zw;
  float dark = dim;
  dark = max(dark, shade.y * smoothstep(0.5, 0.0, screen.y));
  dark = max(dark, shade.x * smoothstep(0.72, 1.0, screen.y));
  dark = max(dark, shade.z * smoothstep(0.62, 0.2, screen.x));
  if (kind == 4) {
    colour = vec4(veil, 1.0) * dark * alpha;
    return;
  }
  vec4 c;
  if (kind == 5) {
    /* Cut-outs carry their opacity as brightness in the lower half. */
    vec2 half_ = vec2(uv.x, clamp(uv.y, 0.003, 0.997) * 0.5);
    float cover = smoothstep(0.08, 0.96, (texture(a0, half_ + vec2(0.0, 0.5)).r - 0.0627) * 1.1644);
    c = vec4(fromA(half_).rgb, 1.0) * cover;
  } else c = look(uv);
  if (kind == 2) c = mix(c, fromB(uv), lit(uv));
  if (kind == 3) {
    float line = fract(uv.y * 13.0);
    c = mix(c, fromB(uv), step(line, slats * 1.02));
  }
  c.rgb = mix(c.rgb * tint, veil * c.a, dark);
  float side = 1.0;
  if (feather.x > 0.0) side *= smoothstep(0.0, feather.x, at.x);
  if (feather.y > 0.0) side *= smoothstep(1.0, 1.0 - feather.y, at.x);
  colour = c * alpha * side;
}`;

const CELL_VERTEX = `#version 300 es
in vec2 corner;
uniform vec4 box;
uniform vec2 view, cells;
uniform vec4 crop, region;
uniform vec2 pointer;
/* Place from which the picture opens; z is 0 if it opens everywhere at once. */
uniform vec3 source;
uniform float reach, strength, open;
out vec2 uv;
out float fade, across;
float noise(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ease(float t) { return t * t * (3.0 - 2.0 * t); }
void main() {
  vec2 cell = vec2(mod(float(gl_InstanceID), cells.x), floor(float(gl_InstanceID) / cells.x));
  vec2 size = box.zw / cells;
  vec2 middle = box.xy + (cell + 0.5) * size;
  float random = noise(cell);
  vec2 from = middle - pointer;
  float distance = max(length(from), 1.0);
  float near = strength * ease(clamp((1.0 - distance / reach) * 1.5 - random * 0.25, 0.0, 1.0));
  float inside = step(region.x, middle.x) * step(region.y, middle.y)
    * step(middle.x, region.x + region.z) * step(middle.y, region.y + region.w);
  float far = clamp(length(middle - source.xy) / max(region.z, region.w), 0.0, 1.0);
  float late = source.z > 0.5 ? far * 0.75 + random * 0.25 : random;
  float opened = inside * ease(clamp(open * 1.8 - late * 0.8, 0.0, 1.0));
  float away = max(opened, near);
  float angle = random * 6.28318;
  vec2 way = near > opened * 0.5 && opened < 0.5
    ? from / distance
    : vec2(cos(angle), sin(angle) - 0.4);
  vec2 place = middle + way * away * (46.0 + random * 74.0)
    + (corner - 0.5) * size * (1.0 - away * 0.72) * 1.004;
  if (away > 0.985) place = vec2(-9999.0);
  fade = 1.0 - away * 0.75;
  uv = crop.xy + (cell + corner) / cells * crop.zw;
  across = place.x / view.x;
  gl_Position = vec4(place.x / view.x * 2.0 - 1.0, 1.0 - place.y / view.y * 2.0, 0.0, 1.0);
}`;

const CELL_FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
in float fade, across;

/* Frames come as brightness and two colours (BT.709), other pictures as finished colours. */
uniform sampler2D a0, a1, a2, b0, b1, b2;
uniform bool aSplit, bSplit;
vec4 join(float y, float u, float v) {
  y = 1.16438 * (y - 0.06275);
  u -= 0.50196;
  v -= 0.50196;
  return vec4(clamp(vec3(y + 1.79274 * v, y - 0.21325 * u - 0.53291 * v, y + 2.1124 * u), 0.0, 1.0), 1.0);
}
vec4 fromA(vec2 p) {
  return aSplit ? join(texture(a0, p).r, texture(a1, p).r, texture(a2, p).r) : texture(a0, p);
}
vec4 fromB(vec2 p) {
  return bSplit ? join(texture(b0, p).r, texture(b1, p).r, texture(b2, p).r) : texture(b0, p);
}
uniform float blend, leftShade;
out vec4 colour;
void main() {
  vec4 c = blend > 0.0 ? mix(fromA(uv), fromB(uv), blend) : fromA(uv);
  float dark = leftShade * smoothstep(0.62, 0.2, across);
  colour = vec4(mix(c.rgb, vec3(0.027, 0.039, 0.059), dark), 1.0) * fade;
}`;

const POINT_VERTEX = `#version 300 es
in vec2 from;
in vec2 to;
uniform vec2 view;
uniform float part, size, ratio;
out vec3 tone;
float noise(float i, float k) { return fract(sin(i * 127.1 + k * 311.7) * 43758.5453); }
float ease(float t) { return t * t * (3.0 - 2.0 * t); }
void main() {
  float i = float(gl_VertexID);
  float t = ease(clamp((part - noise(i, 3.0) * 0.45) / 0.55, 0.0, 1.0));
  float burst = sin(t * 3.14159) * (60.0 + noise(i, 7.0) * 150.0);
  float angle = i * 2.39996;
  vec2 place = mix(from, to, t) + vec2(cos(angle), sin(angle)) * burst;
  tone = gl_VertexID % 6 == 0 ? vec3(1.0, 0.44, 0.29) : vec3(1.0, 0.784, 0.5);
  gl_PointSize = size * ratio;
  gl_Position = vec4(place.x / view.x * 2.0 - 1.0, 1.0 - place.y / view.y * 2.0, 0.0, 1.0);
}`;

const POINT_FRAGMENT = `#version 300 es
precision mediump float;
in vec3 tone;
uniform float alpha;
out vec4 colour;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.5, d) * alpha;
  colour = vec4(tone * a, a * 0.4);
}`;

type Uniforms = Record<string, WebGLUniformLocation | null>;

interface Program {
  program: WebGLProgram;
  uniforms: Uniforms;
}

/** What only some kinds of pictures need. */
interface Extra {
  motion?: View["motion"];
  lights?: Float32Array;
  tall?: boolean;
  slats?: number;
}

/**
 * How often the same picture is painted before the stage rests. The browser may hold the very last
 * picture back, so it gets a few more.
 */
const REPEATS = 4;

const WHITE = [1, 1, 1] as const;
const NO_SHADE = [0, 0, 0] as const;
export const NIGHT = [0.027, 0.039, 0.059] as const;
export const DAY = [0.965, 0.945, 0.91] as const;

/**
 * Paints everything that is a picture: films, stills, the train window, the pixels and the points
 * of light. One canvas and a handful of rectangles per frame, so even a small graphics chip keeps
 * up with the screen. Everything between `begin` and `finish` is collected first: a picture that
 * looks like the one before costs nothing. Coordinates are CSS pixels of the window.
 */
export class Stage {
  readonly gl: WebGL2RenderingContext;
  /** Size of the window in CSS pixels. */
  width = 1;
  height = 1;
  /** By how many frames the film in this picture is off. */
  off = 0;
  /** False as soon as something in this frame had to be shown by a stand-in. */
  complete = true;
  private ratio = 1;
  private readonly plate: Program;
  private readonly cell: Program;
  private readonly point: Program;
  private readonly corners: WebGLVertexArrayObject;
  private readonly pictures = new Map<string, Picture>();
  private readonly fetching = new Map<string, Promise<void>>();
  private readonly reels = new Map<string, Reel>();
  private readonly blank: Picture;
  private readonly textures: Textures;
  private readonly projector: Projector;
  private steps: (() => void)[] = [];
  /** Every number that makes up this picture, and the same for the picture before. */
  private marks: number[] = [];
  private before: number[] = [];
  private repeats = 0;
  private pointSets: { array: WebGLVertexArrayObject; count: number }[] = [];

  constructor(
    private readonly canvas: OffscreenCanvas | HTMLCanvasElement,
    private readonly sources: { films: Record<string, string>; pictures: Record<string, string> },
    config: VideoDecoderConfig,
    /** Called when something has arrived, so that a resting picture is painted again. */
    private readonly wake: () => void,
  ) {
    const gl = (canvas as OffscreenCanvas).getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "high-performance",
    });
    if (!gl) throw new Error("No WebGL");
    this.gl = gl;
    this.textures = new Textures(gl);
    this.projector = new Projector(config);
    this.plate = this.build(PLATE_VERTEX, PLATE_FRAGMENT, ["corner"]);
    this.cell = this.build(CELL_VERTEX, CELL_FRAGMENT, ["corner"]);
    this.point = this.build(POINT_VERTEX, POINT_FRAGMENT, ["from", "to"]);
    this.corners = gl.createVertexArray();
    gl.bindVertexArray(this.corners);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.blank = { id: 0, width: 1, height: 1, planes: [this.textures.plane(1, 1, gl.RGBA8)] };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0.043, 0.07, 0.11, 1);
  }

  resize(width: number, height: number, ratio: number) {
    this.width = width;
    this.height = height;
    this.ratio = ratio;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    // A canvas is empty after that.
    this.before.length = 0;
  }

  begin() {
    this.complete = true;
    this.off = 0;
  }

  /** Paints what has been collected, unless it stands on the canvas already. */
  finish() {
    const { gl, steps, marks, before } = this;
    const same = marks.length === before.length && marks.every((mark, at) => mark === before[at]);
    this.repeats = same ? this.repeats + 1 : 0;
    if (this.repeats < REPEATS) {
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const step of steps) step();
    }
    this.before = marks;
    this.marks = before;
    this.marks.length = 0;
    steps.length = 0;
  }

  private add(step: () => void, ...marks: number[]) {
    this.steps.push(step);
    this.marks.push(marks.length, ...marks);
  }

  /** The picture in 16:9 that always covers the window. */
  get cover(): Box {
    const width = Math.max(this.width, (this.height * 16) / 9);
    const height = (width * 9) / 16;
    return { x: (this.width - width) / 2, y: (this.height - height) / 2, width, height };
  }

  /** Fetches films and pictures ahead and lets go of those that are not needed any more. */
  want(films: readonly string[], pictures: readonly string[], ahead: readonly string[]) {
    for (const [name, reel] of this.reels) if (!films.includes(name)) reel.rest();
    for (const name of [...films, ...ahead]) void this.reel(name)?.load();
    for (const [name, picture] of this.pictures) {
      if (pictures.includes(name)) continue;
      this.textures.free(picture);
      this.pictures.delete(name);
    }
    for (const name of pictures) this.fetch(name);
  }

  /** Whether a scene can be shown without gaps. Asks for whatever is missing. */
  holds(films: readonly string[], pictures: readonly string[]): boolean {
    for (const name of pictures) this.fetch(name);
    // What has no source is not used on this screen.
    const { films: reels, pictures: stills } = this.sources;
    return (
      films.every((name) => !reels[name] || this.reel(name)?.started) &&
      pictures.every((name) => !stills[name] || this.pictures.has(name))
    );
  }

  /** Moves a film without showing it. */
  reach(name: string, progress: number) {
    this.reel(name)?.seek(progress);
  }

  /** Decodes the first pictures of a film that comes next, so the change is immediate. */
  warm(name: string, progress: number) {
    const reel = this.reel(name);
    if (reel && !reel.started) reel.seek(progress);
    else reel?.wait();
  }

  film(name: string, progress: number, box: Box = this.cover, look: Look = {}): boolean {
    const shot = this.reel(name)?.seek(progress);
    if (!shot) {
      this.complete = false;
      return false;
    }
    if (shot.off) this.complete = false;
    this.off = shot.off;
    const size = shot.a;
    // An upright film is a strip from the middle of the 16:9 picture.
    const strip = { ...box };
    const share = size.width / size.height / (16 / 9);
    if (share < 0.95) {
      strip.width = box.width * share;
      strip.x = box.x + (box.width - strip.width) / 2;
    }
    this.draw(1, shot.a, shot.b, shot.mix, look.part ?? [0, 0, 1, 1], strip, look, {
      motion: shot.motion,
    });
    return true;
  }

  picture(name: string, box: Box = this.cover, look: Look = {}): boolean {
    const picture = this.pictures.get(name);
    if (!picture) {
      this.fetch(name);
      this.complete = false;
      return false;
    }
    this.draw(0, picture, null, 0, this.crop(picture, box, look), box, look);
    return true;
  }

  /** Two pictures of the same scene: a mixture, the windows of the facade, or slats of a blind. */
  pair(
    name: string,
    other: string,
    how: { blend: number } | { lights: Float32Array; tall: boolean } | { slats: number },
    box: Box = this.cover,
    look: Look = {},
  ): boolean {
    const a = this.pictures.get(name);
    const b = this.pictures.get(other);
    if (!a || !b) {
      this.fetch(name);
      this.fetch(other);
      this.complete = false;
      return a ? this.picture(name, box, look) : b ? this.picture(other, box, look) : false;
    }
    const crop = this.crop(a, box, look);
    if ("lights" in how) this.draw(2, a, b, 0, crop, box, look, how);
    else if ("slats" in how) this.draw(3, a, b, 0, crop, box, look, how);
    else this.draw(1, a, b, how.blend, crop, box, look);
    return true;
  }

  sizeOf(name: string): { width: number; height: number } | null {
    return this.pictures.get(name) ?? null;
  }

  /**
   * A picture without background: colours in its upper half, opacity in the lower one. `hole` is a
   * part in which there is nothing to see, as shares of the picture; it is left out.
   */
  cutOut(
    name: string,
    box: Box,
    look: Look = {},
    hole?: readonly [left: number, top: number, right: number, bottom: number],
  ) {
    const picture = this.pictures.get(name);
    if (!picture) {
      this.fetch(name);
      this.complete = false;
      return;
    }
    if (!hole) return this.draw(5, picture, null, 0, [0, 0, 1, 1], box, look);
    // Whole points, so that the four parts around the hole meet without a seam.
    const whole = (value: number) => Math.round(value * this.ratio) / this.ratio;
    const right = box.x + box.width;
    const bottom = box.y + box.height;
    const x0 = whole(box.x + box.width * hole[0]);
    const y0 = whole(box.y + box.height * hole[1]);
    const x1 = whole(box.x + box.width * hole[2]);
    const y1 = whole(box.y + box.height * hole[3]);
    for (const [a, b, c, d] of [
      [box.x, box.y, right, y0],
      [box.x, y1, right, bottom],
      [box.x, y0, x0, y1],
      [x1, y0, right, y1],
    ] as const) {
      const part = { x: a, y: b, width: c - a, height: d - b };
      const crop = [
        (a - box.x) / box.width,
        (b - box.y) / box.height,
        part.width / box.width,
        part.height / box.height,
      ] as const;
      this.draw(5, picture, null, 0, crop, part, look);
    }
  }

  /** A cut-out around a point, with the given height. */
  sprite(name: string, x: number, y: number, height: number, look: Look) {
    const size = this.pictures.get(name);
    const width = size ? (height * size.width) / (size.height / 2) : height;
    this.cutOut(name, { x: x - width / 2, y: y - height / 2, width, height }, look);
  }

  /** One colour over the whole window. */
  fill(colour: readonly [number, number, number]) {
    const box = { x: 0, y: 0, width: this.width, height: this.height };
    this.draw(4, this.blank, null, 0, [0, 0, 1, 1], box, { dim: 1, veil: colour });
  }

  /** Only the shade, over everything that has been painted so far. */
  veil(shade: readonly [number, number, number], colour: readonly [number, number, number]) {
    // The shade at the top ends after a bit more than a quarter of the window.
    const height = shade[1] || shade[2] ? this.height : this.height * 0.28;
    const box = { x: 0, y: 0, width: this.width, height };
    this.draw(4, this.blank, null, 0, [0, 0, 1, 1], box, { shade, veil: colour });
  }

  /**
   * The same picture as `pair` with a mixture, cut into cells that fly apart around the pointer and
   * within `region`. What was painted before shows through.
   */
  cells(
    name: string,
    other: string | null,
    blend: number,
    box: Box,
    look: Look,
    field: {
      region: Box;
      open: number;
      /** Place from which the picture opens; without it the cells open at random. */
      from: readonly [number, number] | null;
      pointer: readonly [number, number];
      /** Radius around the pointer in which the cells give way. */
      reach: number;
      strength: number;
      size: number;
    },
  ) {
    const { gl, cell } = this;
    const a = this.pictures.get(name);
    if (!a) return;
    const b = (other && this.pictures.get(other)) || a;
    const u = cell.uniforms;
    const mixed = b === a ? 0 : blend;
    const crop = this.crop(a, box, look);
    const columns = Math.ceil(box.width / field.size);
    const rows = Math.ceil(box.height / field.size);
    const { region, pointer, strength, open, reach } = field;
    const [sx, sy] = field.from ?? [0, 0];
    const source = [sx, sy, field.from ? 1 : 0] as const;
    const left = look.shade?.[2] ?? 0;
    const { clip } = look;
    this.add(
      () => {
        gl.useProgram(cell.program);
        gl.bindVertexArray(this.corners);
        this.bind(u, a, b);
        gl.uniform1f(u.blend!, mixed);
        gl.uniform4f(u.box!, box.x, box.y, box.width, box.height);
        gl.uniform4f(u.crop!, ...crop);
        gl.uniform2f(u.cells!, columns, rows);
        gl.uniform2f(u.view!, this.width, this.height);
        gl.uniform4f(u.region!, region.x, region.y, region.width, region.height);
        gl.uniform2f(u.pointer!, ...pointer);
        gl.uniform3f(u.source!, ...source);
        gl.uniform1f(u.reach!, reach);
        gl.uniform1f(u.strength!, strength);
        gl.uniform1f(u.open!, open);
        gl.uniform1f(u.leftShade!, left);
        this.clip(clip);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, columns * rows);
        this.clip();
      },
      ...[a.id, b.id, mixed, box.x, box.y, box.width, box.height, ...crop, columns, rows],
      ...[region.x, region.y, region.width, region.height, ...pointer, strength, open, left],
      ...source,
    );
  }

  /** Figures made of points: neighbouring figures are kept as one buffer with start and end. */
  setPoints(forms: Float32Array[]) {
    const { gl } = this;
    for (const { array } of this.pointSets) gl.deleteVertexArray(array);
    const buffers = forms.map((form) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, form, gl.STATIC_DRAW);
      return buffer;
    });
    this.pointSets = forms.slice(1).map((form, index) => {
      const array = gl.createVertexArray();
      gl.bindVertexArray(array);
      [buffers[index]!, buffers[index + 1]!].forEach((buffer, place) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(place);
        gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0);
      });
      return { array, count: form.length / 2 };
    });
    gl.bindVertexArray(null);
  }

  /** `way` counts the figures: 1.5 is halfway between the second and the third. */
  points(way: number, alpha: number) {
    const { gl, point } = this;
    const index = Math.min(Math.floor(way), this.pointSets.length - 1);
    const set = this.pointSets[index];
    if (!set || alpha <= 0) return;
    this.add(
      () => {
        gl.useProgram(point.program);
        gl.bindVertexArray(set.array);
        gl.uniform2f(point.uniforms.view!, this.width, this.height);
        // Every figure stands still for a while before it breaks up again.
        gl.uniform1f(point.uniforms.part!, Math.min(1, Math.max(0, (way - index - 0.22) / 0.56)));
        gl.uniform1f(point.uniforms.size!, this.width < 800 ? 3 : 4.6);
        gl.uniform1f(point.uniforms.ratio!, this.ratio);
        gl.uniform1f(point.uniforms.alpha!, alpha);
        gl.drawArrays(gl.POINTS, 0, set.count);
      },
      ...[way, alpha, set.count],
    );
  }

  private reel(name: string): Reel | undefined {
    const known = this.reels.get(name);
    const url = this.sources.films[name];
    if (known || !url) return known;
    const reel = new Reel(this.textures, this.projector, url, this.wake);
    this.reels.set(name, reel);
    return reel;
  }

  private fetch(name: string) {
    const url = this.sources.pictures[name];
    if (!url || this.pictures.has(name) || this.fetching.has(name)) return;
    const task = fetch(url)
      .then(async (response) => {
        if (!response.ok) throw new Error(`${url}: ${response.status}`);
        return this.unpack(name, await response.arrayBuffer());
      })
      .catch(() => {})
      .finally(() => this.fetching.delete(name));
    this.fetching.set(name, task);
  }

  private place(name: string, picture: Picture) {
    const old = this.pictures.get(name);
    if (old) this.textures.free(old);
    this.pictures.set(name, picture);
    this.wake();
  }

  /** A still is a film with a single frame. */
  private unpack(name: string, buffer: ArrayBuffer) {
    return new Promise<void>((done, fail) => {
      const take = async (frame: VideoFrame) => {
        this.place(name, await this.textures.frame(frame, null));
        done();
      };
      const data = new Uint8Array(buffer, 8);
      this.projector.show(data, true, 0, (frame) => void take(frame).catch(fail), fail);
    });
  }

  /** Uses every drawing program once, because the graphics chip translates them at first use. */
  rehearse() {
    const { gl, blank } = this;
    const box = { x: -4, y: -4, width: 2, height: 2 };
    for (const kind of [0, 1, 2, 3, 4, 5])
      for (const blur of [0, 0.1])
        this.draw(kind, blank, blank, 0.5, [0, 0, 1, 1], box, { blur, feather: [0.1, 0.1] });
    this.pictures.set("", blank);
    const field = {
      region: box,
      open: 0.5,
      from: null,
      pointer: [0, 0] as const,
      reach: 1,
      strength: 1,
      size: 1,
    };
    this.cells("", null, 0, box, {}, field);
    this.pictures.delete("");
    this.setPoints([new Float32Array(4), new Float32Array(4)]);
    this.points(0.5, 1);
    this.finish();
    gl.flush();
  }

  /** Part of a picture that fills the box, like `object-fit: cover` with `object-position`. */
  private crop(picture: Picture, box: Box, look: Look): [number, number, number, number] {
    if (look.part) return [...look.part];
    const [fx, fy] = look.focus ?? [0.5, 0.5];
    const scale = Math.max(box.width / picture.width, box.height / picture.height);
    const w = box.width / (picture.width * scale);
    const h = box.height / (picture.height * scale);
    const x = (1 - w) * fx;
    const y = (1 - h) * fy;
    return look.mirror ? [x + w, y, -w, h] : [x, y, w, h];
  }

  private clip(box?: Box) {
    const { gl, ratio } = this;
    if (!box) return gl.disable(gl.SCISSOR_TEST);
    gl.enable(gl.SCISSOR_TEST);
    const bottom = this.height - box.y - box.height;
    gl.scissor(
      Math.round(box.x * ratio),
      Math.round(bottom * ratio),
      Math.round(box.width * ratio),
      Math.round(box.height * ratio),
    );
  }

  /** Puts two pictures on the six places of the shader. */
  private bind(u: Uniforms, first: Picture, second: Picture) {
    const { gl } = this;
    [first, second].forEach((picture, which) => {
      for (let i = 0; i < 3; i += 1) {
        gl.activeTexture(gl.TEXTURE0 + which * 3 + i);
        gl.bindTexture(gl.TEXTURE_2D, picture.planes[i] ?? picture.planes[0]!);
      }
    });
    ["a0", "a1", "a2", "b0", "b1", "b2"].forEach((name, unit) => gl.uniform1i(u[name]!, unit));
    gl.uniform1i(u.aSplit!, first.planes.length === 3 ? 1 : 0);
    gl.uniform1i(u.bSplit!, second.planes.length === 3 ? 1 : 0);
    gl.activeTexture(gl.TEXTURE0);
  }

  private draw(
    kind: number,
    first: Picture,
    second: Picture | null,
    blend: number,
    crop: readonly [number, number, number, number],
    box: Box,
    look: Look,
    { motion, lights, tall = false, slats = 0 }: Extra = {},
  ) {
    const alpha = look.alpha ?? 1;
    if (alpha <= 0.002) return;
    const { gl, plate } = this;
    const u = plate.uniforms;
    const { turn = 0, dim = 0, tint = WHITE, shade = NO_SHADE, veil = NIGHT, clip } = look;
    const feather = look.feather ?? ([0, 0] as const);
    const blur = (look.blur ?? 0) * crop[2];
    const other = second ?? first;
    // A film that is shown larger than it is gets a little of its sharpness back.
    const larger = (box.width * this.ratio * crop[2]) / first.width;
    const crisp = first.planes.length === 3 ? Math.min(0.34, (larger - 0.8) * 0.5) : 0;
    this.add(
      () => {
        gl.useProgram(plate.program);
        gl.bindVertexArray(this.corners);
        this.bind(u, first, other);
        gl.uniform1i(u.kind!, kind);
        gl.uniform1i(u.motion!, 6);
        gl.uniform2f(u.drift!, motion?.x ?? 0, motion?.y ?? 0);
        gl.activeTexture(gl.TEXTURE6);
        gl.bindTexture(gl.TEXTURE_2D, motion?.map ?? this.blank.planes[0]!);
        gl.activeTexture(gl.TEXTURE0);
        if (lights) gl.uniform1fv(u["lights[0]"]!, lights);
        gl.uniform1i(u.tall!, tall ? 1 : 0);
        gl.uniform1f(u.slats!, slats);
        gl.uniform1f(u.blend!, blend);
        gl.uniform4f(u.box!, box.x, box.y, box.width, box.height);
        gl.uniform4f(u.crop!, ...crop);
        gl.uniform2f(u.view!, this.width, this.height);
        gl.uniform1f(u.turn!, turn);
        gl.uniform1f(u.crisp!, crisp);
        gl.uniform2f(u.grain!, 1 / first.width, 1 / first.height);
        gl.uniform1f(u.alpha!, alpha);
        gl.uniform1f(u.dim!, dim);
        gl.uniform1f(u.blur!, blur);
        gl.uniform3f(u.tint!, ...tint);
        gl.uniform3f(u.shade!, ...shade);
        gl.uniform3f(u.veil!, ...veil);
        gl.uniform2f(u.feather!, ...feather);
        this.clip(clip);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (clip) this.clip();
      },
      ...[kind, first.id, other.id, blend, alpha, dim, blur, turn, slats, crisp],
      ...[...crop, box.x, box.y, box.width, box.height, ...tint, ...shade, ...veil, ...feather],
      ...(clip ? [clip.x, clip.y, clip.width, clip.height] : []),
      ...(lights ?? []),
    );
  }

  private build(vertex: string, fragment: string, inputs: string[]): Program {
    const { gl } = this;
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(shader) ?? "Shader");
    }
    inputs.forEach((name, index) => gl.bindAttribLocation(program, index, name));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) ?? "Program");
    const uniforms: Uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
    for (let index = 0; index < count; index += 1) {
      const name = gl.getActiveUniform(program, index)!.name;
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    return { program, uniforms };
  }
}
