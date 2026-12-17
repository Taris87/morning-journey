import { clamp, clockText, minutesAt } from "./math";
import type { Pictures, Stretch } from "./picture";
import { sendProgress } from "./progress";

type Span = readonly [from: number, to: number];

interface Scene {
  el: HTMLElement;
  range: Span;
  q: number;
}

/** Something that shows only in a part of the way. */
interface Mark {
  el: HTMLElement;
  range: Span;
  on: boolean;
  /** Project whose picture this belongs to: a click can open and close it. */
  project: HTMLElement | null;
}

interface Track {
  el: HTMLElement;
  stage: HTMLElement;
  /** Place on the page and way that the stage stays pinned, in CSS pixels. */
  top: number;
  way: number;
  stops: number[];
  /** From this share on the words stand in front of bright pictures. */
  dawn: number;
  marks: Mark[];
  scenes: Scene[];
  p: number;
}

const span = (value: string | undefined): Span => {
  const [from = 0, to = 1] = (value ?? "").split(",").map(Number);
  return [from, to];
};

/** Order in which the windows of the facade light up, and from when to when. */
const WINDOWS = 46;
const LIGHTS = { from: 0.585, step: 0.0048, rest: 0.9 } as const;

/**
 * Drives the journey. Every station is a tall track with a pinned stage. The engine turns the
 * scroll position into the progress of each track, shows and hides the words, moves the clock and
 * tells the painter where the film stands. Nothing here touches the layout while scrolling: places
 * are measured once, and the words move with CSS transitions.
 */
export function startEngine(root: HTMLElement, pictures: Pictures, signal: AbortSignal) {
  const film = root.querySelector<HTMLElement>("[data-film-screen]")!;
  const tracks: Track[] = [...root.querySelectorAll<HTMLElement>("[data-track]")].map((el) => {
    const scenes = [...el.querySelectorAll<HTMLElement>("[data-q]")].map((scene) => ({
      el: scene,
      range: span(scene.dataset.q),
      q: -1,
    }));
    return {
      el,
      stage: el.querySelector<HTMLElement>(".j-stage")!,
      top: 0,
      way: 1,
      stops: (el.dataset.clock ?? "").split(",").map(Number),
      dawn: el.dataset.tone === "day" ? Number(el.dataset.dawn ?? 0) : Infinity,
      marks: [...el.querySelectorAll<HTMLElement>("[data-on], [data-in]")].map((mark) => {
        // data-in counts within the scene around it, data-on within the whole track.
        const [a, b] = span(mark.dataset.on ?? mark.dataset.in);
        const scene = mark.dataset.in && scenes.find((entry) => entry.el.contains(mark));
        const [from, to] = scene ? scene.range : [0, 1];
        const range: Span = [from + (to - from) * a, from + (to - from) * b];
        const project = mark.matches("[data-slot], .j-credit")
          ? mark.closest<HTMLElement>("[data-project]")
          : null;
        return { el: mark, range, on: false, project };
      }),
      scenes,
      p: -1,
    };
  });
  const faces = [...root.querySelectorAll<HTMLElement>("[data-clock-face]")];
  const links = [...root.querySelectorAll<HTMLAnchorElement>("[data-timetable] a")];
  const keys = [...root.querySelectorAll<HTMLElement>(".j-buttons a")];
  const skills = [...root.querySelectorAll<HTMLElement>("[data-skill]")];
  /** Projects whose picture a click has opened or closed. Until then the scrolling does that. */
  const held = new Map<HTMLElement, boolean>();
  let frame = 0;
  let current = -1;
  let floor = -1;
  let face = "";
  let station = "";
  let place = scrollY;
  let lights = "";

  const tick = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  function measure() {
    const offset = scrollY;
    for (const track of tracks) {
      const box = track.el.getBoundingClientRect();
      track.top = box.top + offset;
      track.way = Math.max(1, box.height - track.stage.offsetHeight);
      track.p = -1;
    }
    current = -1;
    const slots: Record<string, { x: number; y: number; width: number; height: number }> = {};
    for (const slot of root.querySelectorAll<HTMLElement>("[data-slot]")) {
      const box = slot.getBoundingClientRect();
      const stage = slot.closest(".j-stage")!.getBoundingClientRect();
      slots[slot.dataset.slot!] = {
        x: box.left - stage.left,
        y: box.top - stage.top,
        width: box.width,
        height: box.height,
      };
    }
    pictures.send({ type: "slots", slots });
    const width = film.clientWidth;
    // Sharp enough for the film, and not more points than a small graphics chip can fill.
    const ratio = Math.min(devicePixelRatio, 1.5, 1640 / Math.max(width, film.clientHeight));
    pictures.send({
      type: "size",
      width,
      height: film.clientHeight,
      ratio: Math.max(ratio, 0.8),
      stretches: tracks.map(({ el, top, way }): Stretch => ({
        scene: el.dataset.scene || el.id,
        top,
        length: way,
      })),
    });
    tick();
  }

  function apply(track: Track, p: number) {
    if (p === track.p) return;
    track.p = p;
    for (const mark of track.marks) {
      const own = mark.project ? held.get(mark.project) : undefined;
      const on = (own ?? p >= mark.range[0]) && p <= mark.range[1];
      if (on === mark.on) continue;
      mark.on = on;
      mark.el.classList.toggle("on", on);
    }
    for (const scene of track.scenes) {
      const [from, to] = scene.range;
      const q = clamp((p - from) / (to - from));
      if (q === scene.q) continue;
      scene.q = q;
      if (q <= 0 && held.delete(scene.el))
        pictures.send({ type: "open", id: scene.el.dataset.project!, open: null, x: 0, y: 0 });
      const active = p >= from && (p < to || to >= 1);
      scene.el.toggleAttribute("data-active", active);
      if (scene.el.dataset.slide !== undefined) {
        // The lift goes up: a floor comes in above, rests and leaves below while the next one
        // follows without a gap. The scene is 1.7 floors long, so two neighbours overlap.
        const d = (q - 0.5) * 1.7;
        const t = clamp((Math.abs(d) - 0.3) / 0.4);
        const still = scene.el.dataset.slide === (d < 0 ? "first" : "last");
        const shift = still ? 0 : Math.sign(d) * t * t * (3 - 2 * t);
        scene.el.style.transform = `translate3d(0, ${(shift * 100).toFixed(2)}%, 0)`;
      }
      sendProgress(scene.el, q);
    }
    sendProgress(track.el, p);
  }

  function shine(track: Track) {
    if (track.el.id !== "stadt") return;
    const { p } = track;
    const layer = track.el.dataset.state ?? "";
    const all = p >= LIGHTS.rest;
    const next = Array.from({ length: 64 }, (_, i) => {
      if (i >= 60) return all || p >= [0.06, 0.18, 0.28, 0.38][i - 60]! ? 1 : 0;
      const on = i < WINDOWS && p >= LIGHTS.from + ((i * 17) % WINDOWS) * LIGHTS.step;
      skills[i]?.classList.toggle("on", on);
      if (all) return 1;
      return on && (!layer || skills[i]?.dataset.layers?.split(" ").includes(layer)) ? 1 : 0;
    });
    const text = next.join("");
    if (text === lights) return;
    lights = text;
    pictures.send({ type: "mood", lights: next });
  }

  function update() {
    frame = 0;
    const y = Math.max(0, place);
    pictures.send({ type: "scroll", y });
    let index = 0;
    while (index + 1 < tracks.length && tracks[index + 1]!.top <= y + 0.5) index += 1;
    const track = tracks[index];
    if (!track) return;
    const p = clamp((y - track.top) / track.way);
    if (index !== current) {
      tracks.forEach((other, at) => {
        if (at !== index) apply(other, at < index ? 1 : 0);
        other.el.toggleAttribute("data-live", at === index);
      });
      current = index;
    }
    const tone = p >= track.dawn ? "day" : "night";
    if (root.dataset.tone !== tone) root.dataset.tone = tone;
    apply(track, p);
    shine(track);
    const active = track.scenes.find(({ range }) => p >= range[0] && p < range[1]);
    const here = (active?.el.dataset.project && active.el.id) || track.el.id || station;
    const time = clockText(minutesAt(track.stops, p));
    if (time !== face) {
      face = time;
      for (const el of faces) el.textContent = time;
    }
    if (track.el.id === "aufzug") {
      const floors = track.scenes.filter(({ el }) => el.dataset.floorAt);
      const [first, height] = span(floors[0]?.el.dataset.floorAt);
      const passed = clamp(Math.floor((p - first) / height) + 1, 0, floors.length);
      if (passed !== floor) {
        floor = passed;
        keys.forEach((key, at) => {
          if (at === passed) key.setAttribute("aria-current", "location");
          else key.removeAttribute("aria-current");
        });
      }
    }
    if (here !== station) {
      station = here;
      root.dataset.station = here;
      for (const link of links)
        if (link.hash === `#${here}`) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    }
  }

  /** Scroll position at which a station or a scene shows its content. */
  function positionOf(target: Element): number | null {
    const track = tracks.find(({ el }) => el === target.closest("[data-track]"));
    if (!track) return null;
    const scene = target.closest<HTMLElement>("[data-q]");
    if (scene) {
      const [from, to] = span(scene.dataset.q);
      return track.top + track.way * (from + (to - from) * Number(scene.dataset.rest ?? 0.5));
    }
    // Something that shows only for a while is reached in the middle of that while.
    const mark = target.closest<HTMLElement>("[data-on]");
    if (mark && track.el.contains(mark)) {
      const [from, to] = span(mark.dataset.on);
      return track.top + track.way * ((from + Math.min(to, 1)) / 2);
    }
    return track.top + track.way * Number(track.el.dataset.rest ?? 0.4);
  }

  function goTo(id: string, focus: boolean): boolean {
    const target = id ? document.getElementById(id) : null;
    const top = target && root.contains(target) ? positionOf(target) : null;
    if (!target || top === null) return false;
    scrollTo({ top, behavior: "instant" });
    if (focus) {
      const heading = target.querySelector<HTMLElement>("h1, h2, h3");
      heading?.setAttribute("tabindex", "-1");
      heading?.focus({ preventScroll: true });
    }
    return true;
  }

  addEventListener(
    "scroll",
    () => {
      // The glide knows the place more exactly than the rounded scroll position.
      if (Math.abs(place - scrollY) > 1) place = scrollY;
      tick();
    },
    { passive: true, signal },
  );
  root.addEventListener(
    "click",
    (event) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey) return;
      if (!goTo(link.hash.slice(1), true)) return;
      event.preventDefault();
      link.closest("dialog")?.close();
      history.pushState(null, "", link.hash);
    },
    { signal },
  );
  // Comes after the jump of the browser itself, also for the back button.
  addEventListener("hashchange", () => goTo(location.hash.slice(1), false), { signal });
  // Tabbing into a station that is not on stage yet brings it there.
  root.addEventListener(
    "focusin",
    (event) => {
      const target = event.target as HTMLElement;
      if (!target.matches(":focus-visible")) return;
      const track = target.closest<HTMLElement>("[data-track]");
      if (!track) return;
      const scene = target.closest<HTMLElement>("[data-q]");
      const mark = target.closest<HTMLElement>("[data-on], [data-in]");
      const shown =
        track.hasAttribute("data-live") &&
        (!scene || scene.hasAttribute("data-active")) &&
        (!mark || mark.classList.contains("on"));
      const top = shown ? null : positionOf(target);
      if (top !== null) scrollTo({ top, behavior: "instant" });
    },
    { signal },
  );

  // Switches on the page that change the picture.
  root.addEventListener(
    "journeystate",
    (event) => {
      const scene = event.target as HTMLElement;
      const on = scene.dataset.state ? 1 : 0;
      if (scene.hasAttribute("data-hall")) pictures.send({ type: "mood", lit: on });
      if (scene.dataset.project === "agenten") pictures.send({ type: "mood", released: on });
      if (scene.dataset.project === "vital") pictures.send({ type: "mood", dark: on });
      tick();
    },
    { signal },
  );
  const window_ = root.querySelector<HTMLElement>("[data-window]");
  const ride = window_?.closest<HTMLElement>("[data-track]");
  const within = ({ clientX: x, clientY: y }: MouseEvent) => {
    const box = window_!.getBoundingClientRect();
    return x > box.left && x < box.right && y > box.top && y < box.bottom;
  };
  const point = (event: PointerEvent, over: boolean) =>
    pictures.send({ type: "pointer", x: event.clientX, y: event.clientY, over });
  ride?.addEventListener("pointermove", (event) => point(event, within(event)), {
    passive: true,
    signal,
  });
  // A click on the window opens the whole picture of the project, or closes it.
  ride?.addEventListener(
    "click",
    (event) => {
      if ((event.target as Element).closest("a, button, dialog, .j-panel") || !within(event))
        return;
      const track = tracks.find(({ el }) => el === ride)!;
      const scene = track.scenes.find(({ el }) => el.hasAttribute("data-active"));
      const slot = scene?.el.querySelector<HTMLElement>("[data-slot]");
      // Only while the train stands.
      if (!slot || !scene || scene.q < (scene.range[0] ? 0.2 : 0.02) || scene.q > 0.68) return;
      const open = !slot.classList.contains("on");
      held.set(scene.el, open);
      pictures.send({
        type: "open",
        id: scene.el.dataset.project!,
        open,
        x: event.clientX,
        y: event.clientY,
      });
      track.p = -1;
      tick();
    },
    { signal },
  );
  for (const end of ["pointerleave", "pointercancel"] as const)
    ride?.addEventListener(end, (event) => point(event, false), { signal });

  const observer = new ResizeObserver(measure);
  observer.observe(film);
  observer.observe(root);
  signal.addEventListener("abort", () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  });
  measure();
  if (location.hash) requestAnimationFrame(() => goTo(location.hash.slice(1), false));
  return {
    /** Takes the exact place of the soft scrolling. */
    moved(y: number) {
      place = y;
      tick();
    },
  };
}
