import { prefersReducedMotion } from "./env";

export type TransitionKind = "filter" | "theme";

/**
 * Runs a DOM update inside a View Transition when the browser supports it and motion is
 * welcome; otherwise applies it straight away. `<html data-vt>` names the kind of transition
 * for the duration, so motion.css can style only that one.
 */
export function withViewTransition(kind: TransitionKind, update: () => void): void {
  if (typeof document.startViewTransition !== "function" || prefersReducedMotion()) {
    update();
    return;
  }
  const root = document.documentElement;
  const clear = () => {
    if (root.dataset.vt === kind) delete root.dataset.vt;
  };
  root.dataset.vt = kind;
  try {
    document.startViewTransition(update).finished.then(clear, clear);
  } catch {
    clear();
    update();
  }
}
