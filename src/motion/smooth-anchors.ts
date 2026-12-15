import { prefersReducedMotion } from "./env";
import { isInPageLink } from "./header";

/** Longest expected jump; afterwards the default (instant) scrolling is restored in any case. */
const MAX_JUMP_MS = 1500;

/**
 * Smooth scrolling only for clicks on in-page links. The page itself scrolls instantly, so a
 * page loaded with an anchor (/de#kontakt), history navigation and route changes land on their
 * target without a visible scroll.
 */
export function startSmoothAnchors(): () => void {
  const root = document.documentElement;
  let timer = 0;

  const reset = () => {
    window.clearTimeout(timer);
    timer = 0;
    root.style.removeProperty("scroll-behavior");
  };
  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!isInPageLink(event.target) || prefersReducedMotion()) return;
    // Set before the browser performs the fragment navigation (default action of this click).
    root.style.scrollBehavior = "smooth";
    window.clearTimeout(timer);
    timer = window.setTimeout(reset, MAX_JUMP_MS);
  };
  const onScrollEnd = () => {
    if (timer) reset();
  };

  document.addEventListener("click", onClick);
  window.addEventListener("scrollend", onScrollEnd);
  return () => {
    document.removeEventListener("click", onClick);
    window.removeEventListener("scrollend", onScrollEnd);
    reset();
  };
}
