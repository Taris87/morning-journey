export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** True when the visitor asked for reduced motion (or the query cannot be evaluated). */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Calls `onChange` whenever the reduced-motion preference changes; returns the unsubscribe. */
export function watchReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/** Motion layers need IntersectionObserver; without it everything simply stays visible. */
export function canObserve(): boolean {
  return typeof window !== "undefined" && "IntersectionObserver" in window;
}

/** An element in a `display: none` subtree (hidden app shell, filtered project) has no box. */
export function isRendered(element: Element): boolean {
  const rect = element.getBoundingClientRect();
  return rect.width > 0 || rect.height > 0;
}

export const noop = () => {};
