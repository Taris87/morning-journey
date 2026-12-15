import { canObserve, isRendered, noop, prefersReducedMotion } from "./env";

/** Class on <html> that enables the hidden start state of `[data-rv]` (see motion.css). */
export const REVEAL_ROOT_CLASS = "rv-on";
/** Class on a `[data-rv]` element once it has been revealed. */
export const REVEALED_CLASS = "is-in";

// The start state moves elements down by 26 px; the check compensates for it with a margin.
const START_OFFSET = 30;

/**
 * True when the element has a box, its top edge has reached the bottom of the viewport and it
 * overlaps the viewport horizontally (cards of the horizontal gallery wait until they slide in).
 */
export function hasReachedViewport(element: Element): boolean {
  if (!isRendered(element)) return false;
  const rect = element.getBoundingClientRect();
  return (
    rect.top - START_OFFSET < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth
  );
}

/** Reveals every element of `selector` that is on screen or above it (no transition). */
export function revealReached(selector: string): void {
  document.querySelectorAll(selector).forEach((element) => {
    if (hasReachedViewport(element)) element.classList.add(REVEALED_CLASS);
  });
}

/**
 * Scroll reveals for `[data-rv]`. The hidden start state exists only while <html> carries
 * `rv-on`, and that class is set here, after everything already on screen has been marked as
 * revealed. Without JavaScript, without IntersectionObserver or with reduced motion nothing is
 * ever hidden. Returns a cleanup that removes `rv-on` again (all content visible).
 */
export function startReveal(): () => void {
  if (prefersReducedMotion() || !canObserve()) return noop;
  const items = Array.from(document.querySelectorAll<HTMLElement>("[data-rv]"));
  if (!items.length) return noop;

  const root = document.documentElement;
  const pending = new Set<Element>();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) show(entry.target);
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0 },
  );

  function show(element: Element) {
    element.classList.add(REVEALED_CLASS);
    pending.delete(element);
    observer.unobserve(element);
  }

  for (const element of items) {
    if (element.classList.contains(REVEALED_CLASS)) continue;
    if (hasReachedViewport(element)) element.classList.add(REVEALED_CLASS);
    else pending.add(element);
  }
  // Enter the start state without transitions, otherwise off-screen content would fade out.
  root.classList.add(REVEAL_ROOT_CLASS, "rv-init");
  void document.body.offsetHeight;
  root.classList.remove("rv-init");
  pending.forEach((element) => observer.observe(element));

  // Safety net for the negative root margin, anchor jumps and restored scroll positions.
  const sweep = () => {
    for (const element of Array.from(pending)) if (hasReachedViewport(element)) show(element);
  };
  let idle = 0;
  const onScroll = () => {
    window.clearTimeout(idle);
    idle = window.setTimeout(sweep, 150);
  };
  // Keyboard focus never lands on something invisible.
  const onFocus = (event: FocusEvent) => {
    if (!(event.target instanceof Element)) return;
    let element = event.target.closest("[data-rv]");
    while (element) {
      show(element);
      element = element.parentElement?.closest("[data-rv]") ?? null;
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", sweep);
  window.addEventListener("pageshow", sweep);
  window.addEventListener("hashchange", sweep);
  document.addEventListener("focusin", onFocus);

  return () => {
    observer.disconnect();
    window.clearTimeout(idle);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    window.removeEventListener("load", sweep);
    window.removeEventListener("pageshow", sweep);
    window.removeEventListener("hashchange", sweep);
    document.removeEventListener("focusin", onFocus);
    root.classList.remove(REVEAL_ROOT_CLASS);
  };
}
