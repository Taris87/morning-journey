import { noop, prefersReducedMotion } from "./env";
import { pinProgress } from "./scroll-scenes";

/**
 * Condition of the horizontal project gallery; the same query guards the gallery rules in
 * scroll.css (a unit test keeps both in step). Wide and tall enough for a whole card beside its
 * neighbours, JavaScript running (the scroll position drives the rail) and no reduced motion.
 * Everywhere else the case studies stay in their vertical layout.
 */
export const GALLERY_QUERY =
  "screen and (scripting: enabled) and (min-width: 1200px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)";

/**
 * Condition of the card stack on phones and small tablets (compact cards in scroll.css). The
 * cards pile up while scrolling unless motion is reduced or the window is very low.
 */
export const STACK_QUERY = "screen and (scripting: enabled) and (max-width: 899px)";

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

/** Card in the middle for a progress through the pinned track (0 to 1). */
export function galleryIndex(progress: number, total: number): number {
  if (total <= 1) return 0;
  return Math.round(clamp01(progress) * (total - 1));
}

/** Scroll position (document coordinates) at which card `index` rests in the middle. */
export function galleryScrollTop(
  trackTop: number,
  trackHeight: number,
  viewport: number,
  index: number,
  total: number,
): number {
  const share = total <= 1 ? 0 : clamp01(index / (total - 1));
  return Math.round(trackTop + share * Math.max(0, trackHeight - viewport));
}

let current = 0;
const listeners = new Set<() => void>();

/** Index of the card in the middle (for "Projekt n von N"). */
export function getGalleryIndex(): number {
  return current;
}

export function subscribeGalleryIndex(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setIndex(index: number) {
  if (index === current) return;
  current = index;
  listeners.forEach((listener) => listener());
}

/**
 * Behaviour of the horizontal gallery around the scroll-linked rail (the movement itself is CSS,
 * fed by the `--p` of the pinned track): it reports the card in the middle, marks the track as
 * `data-pinned` once its stage holds on screen (the compact title appears), moves a case into
 * the middle when keyboard focus enters it (WCAG 2.4.11), and loads the screenshots of all cards
 * once the gallery comes close, so cards never arrive empty.
 */
export function startGallery(): () => void {
  if (typeof window === "undefined" || prefersReducedMotion()) return noop;
  const gallery = document.querySelector<HTMLElement>("[data-gallery]");
  if (!gallery || typeof window.matchMedia !== "function") return noop;
  const media = window.matchMedia(GALLERY_QUERY);
  const stack = window.matchMedia(STACK_QUERY);
  let frame = 0;

  const shown = () =>
    Array.from(gallery.querySelectorAll<HTMLElement>("article.case")).filter(
      (item) => !item.hidden,
    );

  // Stack: how deep each card lies in the pile (0 on top, up to 3). It is written to the card
  // itself and only when it changes; `--past` does not inherit, so the browser restyles the card
  // alone and not everything inside it on each frame.
  const depths = new WeakMap<HTMLElement, string>();
  const pile = () => {
    const list = shown();
    const rail = list[0]?.parentElement?.getBoundingClientRect();
    if (!rail || !rail.height) return;
    const rest = parseFloat(getComputedStyle(list[0]!).top) || 0;
    const top = ((rest - rail.top) * list.length) / rail.height;
    list.forEach((card, index) => {
      const depth = Math.min(3, Math.max(0, top - index)).toFixed(3);
      if (depths.get(card) === depth) return;
      depths.set(card, depth);
      card.style.setProperty("--past", depth);
      // Covered by the next card but for its upper edge: only that edge is still drawn
      // (scroll.css). A little before the next card rests, the cut edge lies below it already.
      card.toggleAttribute("data-covered", Number(depth) >= 0.95);
    });
  };

  const measure = () => {
    frame = 0;
    if (!media.matches) {
      gallery.removeAttribute("data-pinned");
      setIndex(0);
      if (stack.matches) pile();
      return;
    }
    const rect = gallery.getBoundingClientRect();
    gallery.toggleAttribute("data-pinned", rect.top <= 1);
    setIndex(galleryIndex(pinProgress(rect.top, rect.height, window.innerHeight), shown().length));
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(measure);
  };

  const center = (card: HTMLElement) => {
    const list = shown();
    const index = list.indexOf(card);
    if (index < 0) return;
    const rect = gallery.getBoundingClientRect();
    const top = galleryScrollTop(
      rect.top + window.scrollY,
      rect.height,
      window.innerHeight,
      index,
      list.length,
    );
    window.scrollTo({ top, behavior: "instant" });
    // The browser may still scroll the focused element into view after this handler.
    requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, behavior: "instant" });
    });
  };

  // Stack: a card that others already cover comes back to its place in the pile.
  const uncover = (card: HTMLElement) => {
    const list = shown();
    const index = list.indexOf(card);
    const first = list[0]?.parentElement;
    if (index < 0 || !first) return;
    const rail = first.getBoundingClientRect();
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const top = rail.top + window.scrollY - padding + (rail.height / list.length) * index;
    window.scrollTo({ top: Math.round(top), behavior: "instant" });
  };

  // Keyboard focus only: a pointer press on a button must not move the card under the pointer.
  const onFocus = (event: FocusEvent) => {
    if (!(media.matches || stack.matches) || !(event.target instanceof Element)) return;
    if (event.target.closest("dialog") || !event.target.matches(":focus-visible")) return;
    const card = event.target.closest<HTMLElement>("article.case");
    if (!card || !gallery.contains(card)) return;
    if (media.matches) center(card);
    else uncover(card);
  };

  // Cards beside the viewport are clipped, so lazy loading would wait until they slide in.
  const loader =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            gallery
              .querySelectorAll<HTMLImageElement>('img[loading="lazy"]')
              .forEach((image) => (image.loading = "eager"));
            loader?.disconnect();
          },
          { rootMargin: "100% 0px 100% 0px" },
        )
      : null;
  loader?.observe(gallery);

  // The filter changes the number of cards (data-cards).
  const filter = new MutationObserver(schedule);
  filter.observe(gallery, { attributes: true, attributeFilter: ["data-cards"] });

  measure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  media.addEventListener("change", schedule);
  document.addEventListener("focusin", onFocus);

  return () => {
    if (frame) cancelAnimationFrame(frame);
    loader?.disconnect();
    filter.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    media.removeEventListener("change", schedule);
    document.removeEventListener("focusin", onFocus);
    gallery.removeAttribute("data-pinned");
    setIndex(0);
  };
}
