"use client";

import { useEffect } from "react";
import { startEngine } from "@/journey/engine";
import { startFlaps } from "@/journey/flaps";
import { startGlass } from "@/journey/glass";
import { startGlide } from "@/journey/glide";
import { startLights } from "@/journey/lights";
import { startLiquid } from "@/journey/liquid";
import { startPixels } from "@/journey/pixels";
import { startPoints } from "@/journey/points";

/** Starts the scroll engine and the effects; people who prefer less motion get a plain page. */
export function JourneyMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".journey");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    if (!root) return;
    let stop = () => {};
    const start = () => {
      stop();
      const abort = new AbortController();
      startLights(root, abort.signal);
      if (still.matches) {
        stop = () => abort.abort();
        return;
      }
      for (const effect of [startPixels, startPoints, startFlaps, startGlass, startLiquid])
        effect(root, abort.signal);
      startGlide(abort.signal);
      const stopEngine = startEngine(root);
      root.dataset.motion = "";
      stop = () => {
        stopEngine();
        abort.abort();
        delete root.dataset.motion;
      };
    };
    start();
    still.addEventListener("change", start);
    return () => {
      still.removeEventListener("change", start);
      stop();
    };
  }, []);
  return null;
}
