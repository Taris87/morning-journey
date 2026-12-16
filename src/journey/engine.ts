import { Film, canPlay } from "./film";
import { clamp, clockText, minutesAt } from "./math";
import { sendProgress } from "./progress";

type Span = readonly [from: number, to: number];

interface Scene {
  el: HTMLElement;
  range: Span;
  q: number;
}

interface Track {
  el: HTMLElement;
  /** Height of the fade from the station before, in viewport heights. */
  over: number;
  stops: number[];
  marks: { el: HTMLElement; range: Span }[];
  scenes: Scene[];
  films: Film[];
  p: number;
  entered: number;
  fresh: boolean;
}

const span = (value: string | undefined): Span => {
  const [from = 0, to = 1] = (value ?? "").split(",").map(Number);
  return [from, to];
};

/**
 * Drives the journey. Every station is a tall track with a pinned stage. The engine turns the
 * scroll position into `--p` (progress on the track), `--in` (fade from the station before) and
 * `--q` (progress of a scene inside a track), switches marks on and off and moves the clock.
 * The layout itself is CSS (journey.css); without motion the stations are plain sections.
 */
export function startEngine(root: HTMLElement): () => void {
  const abort = new AbortController();
  const { signal } = abort;
  const tracks: Track[] = [...root.querySelectorAll<HTMLElement>("[data-track]")].map((el) => ({
    el,
    over: Number(el.dataset.over ?? 0),
    stops: (el.dataset.clock ?? "").split(",").map(Number),
    marks: [...el.querySelectorAll<HTMLElement>("[data-on]")].map((mark) => ({
      el: mark,
      range: span(mark.dataset.on),
    })),
    scenes: [...el.querySelectorAll<HTMLElement>("[data-q]")].map((scene) => ({
      el: scene,
      range: span(scene.dataset.q),
      q: -1,
    })),
    films: [...el.querySelectorAll<HTMLCanvasElement>("canvas[data-film]")].map(
      (canvas) => new Film(canvas),
    ),
    p: 0,
    entered: -1,
    fresh: true,
  }));
  const faces = [...root.querySelectorAll<HTMLElement>("[data-clock-face]")];
  const links = [...root.querySelectorAll<HTMLAnchorElement>("[data-timetable] a")];
  let frame = 0;
  let last = 0;
  let resting = true;
  let shown: number | null = null;
  let station = "";
  /** Films wait until the page itself has loaded. */
  let films = false;

  const tick = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  function update(now: number) {
    frame = 0;
    // After a rest the first step is one frame long, otherwise the picture would start with a jump.
    const dt = resting ? 16 : Math.min(64, now - last);
    resting = true;
    last = now;
    const vh = innerHeight;
    let moving = false;
    let minutes: number | null = null;
    let here = station;
    for (const track of tracks) {
      const box = track.el.getBoundingClientRect();
      const target = clamp(-box.top / Math.max(1, box.height - vh));
      const entered = track.over ? clamp(-box.top / (track.over * vh)) : 1;
      const step = target - track.p;
      if (track.fresh || Math.abs(step) < 0.0003 || Math.abs(step) > 0.5) track.p = target;
      else {
        track.p += step * (1 - Math.exp(-dt / 90));
        moving = true;
      }
      const near = box.top < vh * 1.6 && box.bottom > -vh * 0.6;
      const changed = track.fresh || step !== 0 || entered !== track.entered;
      track.entered = entered;
      if (near && changed) {
        track.el.style.setProperty("--p", track.p.toFixed(4));
        track.el.style.setProperty("--in", entered.toFixed(4));
        track.el.toggleAttribute("data-live", box.top <= 1 && (entered > 0.02 || !track.over));
        for (const { el, range } of track.marks)
          el.classList.toggle("on", track.p >= range[0] && track.p <= range[1]);
        for (const scene of track.scenes) {
          const [from, to] = scene.range;
          const q = clamp((track.p - from) / (to - from));
          if (q === scene.q) continue;
          scene.q = q;
          scene.el.style.setProperty("--q", q.toFixed(4));
          scene.el.toggleAttribute("data-active", track.p >= from && (track.p < to || to === 1));
          sendProgress(scene.el, q);
        }
        sendProgress(track.el, track.p);
      }
      if (films)
        for (const film of track.films) {
          if (near) {
            void film.start();
            film.paint(track.p);
          } else {
            film.release();
            if (box.top > 0 && box.top < vh * 5) film.preload();
          }
        }
      track.fresh = false;
      if (box.top <= 1 && (entered > 0.5 || !track.over)) {
        minutes = minutesAt(track.stops, track.p);
        root.dataset.dial = track.el.dataset.dial ?? "big";
        root.dataset.tone = track.el.dataset.tone ?? "night";
        const active = track.scenes.find(({ range }) => track.p >= range[0] && track.p < range[1]);
        here = (active?.el.dataset.project && active.el.id) || track.el.id || here;
      }
    }
    // A station that is fully covered by the next one is not painted any more.
    tracks.forEach((track, index) => {
      const next = tracks[index + 1];
      const covered = next !== undefined && next.entered >= 1;
      track.el.toggleAttribute("data-covered", covered);
      if (covered) track.el.removeAttribute("data-live");
      else if (track.entered > 0.02 || !track.over)
        track.el.toggleAttribute("data-live", track.el.getBoundingClientRect().top <= 1);
    });
    if (minutes !== null) {
      shown = shown === null ? minutes : shown + (minutes - shown) * (1 - Math.exp(-dt / 170));
      if (Math.abs(minutes - shown) < 0.4) shown = minutes;
      else moving = true;
      const text = clockText(shown);
      for (const face of faces) if (face.textContent !== text) face.textContent = text;
    }
    if (here !== station) {
      station = here;
      root.dataset.station = here;
      for (const link of links)
        if (link.hash === `#${here}`) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    }
    if (moving) {
      resting = false;
      tick();
    }
  }

  /** Scroll position at which a station or a scene shows its content. */
  function positionOf(target: Element): number | null {
    const scene = target.closest<HTMLElement>("[data-q]");
    const track = tracks.find(({ el }) => el === target.closest("[data-track]"));
    if (!track) return null;
    const top = track.el.getBoundingClientRect().top + scrollY;
    const way = track.el.offsetHeight - innerHeight;
    if (scene) {
      const [from, to] = span(scene.dataset.q);
      return top + way * (from + (to - from) * Number(scene.dataset.rest ?? 0.62));
    }
    // Something that shows only for a while is reached in the middle of that while.
    const mark = target.closest<HTMLElement>("[data-on]");
    if (mark && track.el.contains(mark)) {
      const [from, to] = span(mark.dataset.on);
      return top + way * ((from + Math.min(to, 1)) / 2);
    }
    return top + way * Number(track.el.dataset.rest ?? 0.4);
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

  addEventListener("scroll", tick, { passive: true, signal });
  addEventListener("resize", tick, { signal });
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
      const scene = target.closest<HTMLElement>("[data-q]");
      const track = target.closest<HTMLElement>("[data-track]");
      const mark = target.closest<HTMLElement>("[data-on]");
      const shown =
        track?.hasAttribute("data-live") &&
        (!scene || scene.hasAttribute("data-active")) &&
        (!mark || mark.classList.contains("on"));
      if (!track || shown) return;
      const top = positionOf(target);
      if (top !== null) scrollTo({ top, behavior: "instant" });
    },
    { signal },
  );
  void canPlay().then(async (able) => {
    // Without films the journey fades from picture to picture.
    if (!able) return root.toggleAttribute("data-stills", true);
    if (document.readyState !== "complete")
      await new Promise((done) => addEventListener("load", done, { once: true, signal }));
    if (signal.aborted) return;
    films = true;
    tick();
  });
  if (location.hash) requestAnimationFrame(() => goTo(location.hash.slice(1), false));
  tick();
  return () => {
    abort.abort();
    cancelAnimationFrame(frame);
    for (const track of tracks) for (const film of track.films) film.release();
  };
}
