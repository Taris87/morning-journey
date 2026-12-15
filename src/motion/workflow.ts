import { canObserve, noop, prefersReducedMotion } from "./env";

/** Minimum time between two signal runs (a run takes 6 × 600 ms). */
export const SIGNAL_INTERVAL = 6000;
const SIGNAL_DELAY = 300;

/** Resolves when the load animations of the nodes and their connectors have finished. */
function buildFinished(nodes: HTMLElement[]): Promise<unknown> {
  const animations = nodes.flatMap((node) =>
    typeof node.getAnimations === "function" ? node.getAnimations({ subtree: true }) : [],
  );
  return Promise.all(animations.map((animation) => animation.finished.catch(() => undefined)));
}

/** The node where the signal stops: the current step, otherwise the last node. */
export function signalEnd<T extends { dataset: DOMStringMap }>(nodes: T[]): T | undefined {
  return nodes.find((node) => node.dataset.state === "current") ?? nodes[nodes.length - 1];
}

/**
 * Workflow canvas: one signal pass after the build-up (CSS class `is-running`), from the first
 * node to the current step, where it ends (the steps still open stay dark), so nothing loops
 * (WCAG 2.2.2). Hover or focus replays it at most every six seconds; it pauses off screen.
 */
export function startWorkflowSignal(): () => void {
  if (prefersReducedMotion() || !canObserve()) return noop;
  const flow = document.querySelector<HTMLElement>("[data-workflow]");
  if (!flow) return noop;
  const nodes = Array.from(flow.querySelectorAll<HTMLElement>("[data-step]"));
  const last = signalEnd(nodes);
  if (!last) return noop;

  let started = false;
  let disposed = false;
  let lastRun = -Infinity;
  let timer = 0;

  const stop = () => flow.classList.remove("is-running", "is-paused");
  const run = () => {
    if (disposed || flow.classList.contains("is-running")) return;
    const now = performance.now();
    if (now - lastRun < SIGNAL_INTERVAL) return;
    lastRun = now;
    flow.classList.add("is-running");
  };
  const onEnd = (event: AnimationEvent) => {
    if (event.target === last && event.animationName === "wf-pulse") stop();
  };
  const replay = () => {
    if (started) run();
  };

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry) return;
    flow.classList.toggle("is-paused", !entry.isIntersecting);
    if (!entry.isIntersecting || started) return;
    started = true;
    void buildFinished(nodes).then(() => {
      if (!disposed) timer = window.setTimeout(run, SIGNAL_DELAY);
    });
  });
  observer.observe(flow);
  flow.addEventListener("animationend", onEnd);
  flow.addEventListener("animationcancel", onEnd);
  flow.addEventListener("pointerenter", replay);
  flow.addEventListener("focusin", replay);

  return () => {
    disposed = true;
    observer.disconnect();
    window.clearTimeout(timer);
    flow.removeEventListener("animationend", onEnd);
    flow.removeEventListener("animationcancel", onEnd);
    flow.removeEventListener("pointerenter", replay);
    flow.removeEventListener("focusin", replay);
    stop();
  };
}
