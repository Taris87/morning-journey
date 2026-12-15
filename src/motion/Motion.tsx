"use client";

import { useEffect } from "react";
import { startCountUp } from "./count-up";
import { watchReducedMotion } from "./env";
import { startGallery } from "./gallery";
import { startPortals } from "./portals";
import { startReveal } from "./reveal";
import { startScrollScenes } from "./scroll-scenes";
import { startSmoothAnchors } from "./smooth-anchors";
import { startSpotlight } from "./spotlight";
import { startWorkflowSignal } from "./workflow";
import { startWorlds } from "./worlds";

function startAll(): () => void {
  const stops = [
    startWorlds(),
    startPortals(),
    startGallery(),
    startReveal(),
    startCountUp(),
    startWorkflowSignal(),
    startSmoothAnchors(),
    startScrollScenes(),
    startSpotlight(),
  ];
  return () => stops.forEach((stop) => stop());
}

/**
 * Starts the scroll-dependent motion layers of the application once it has hydrated and
 * restarts them when the reduced-motion preference changes (then they simply stay off).
 * The hero build-up itself is pure CSS and needs no JavaScript; the scroll scenes only feed
 * progress values into custom properties, the movement itself is described in scroll.css.
 * The world tracking (current world on <html data-world>) runs with reduced motion as well.
 */
export function Motion() {
  useEffect(() => {
    let stop = startAll();
    const unwatch = watchReducedMotion(() => {
      stop();
      stop = startAll();
    });
    return () => {
      unwatch();
      stop();
    };
  }, []);
  return null;
}
