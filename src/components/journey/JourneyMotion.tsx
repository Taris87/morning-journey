"use client";

import { useEffect } from "react";
import { startEngine } from "@/journey/engine";
import { startFlaps } from "@/journey/flaps";
import { startGlass } from "@/journey/glass";
import { startGlide } from "@/journey/glide";
import { startLights } from "@/journey/lights";
import { startLiquid } from "@/journey/liquid";
import { startPictures } from "@/journey/picture";
import { startPoints } from "@/journey/points";

/**
 * Starts the film and everything that moves with the scrolling. People who prefer less motion, and
 * browsers that cannot play the film, get the same content as a plain page.
 */
export function JourneyMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".journey");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    if (!root) return;
    let stop = () => {};
    const start = () => {
      stop();
      const abort = new AbortController();
      const { signal } = abort;
      stop = () => {
        abort.abort();
        delete root.dataset.motion;
        delete root.dataset.film;
      };
      const screen = root.querySelector<HTMLElement>("[data-film-screen]");
      if (still.matches || !screen || root.hasAttribute("data-plain")) return;
      const canvas = document.createElement("canvas");
      Object.assign(canvas.dataset, screen.dataset);
      screen.append(canvas);
      signal.addEventListener("abort", () => canvas.remove());
      const pictures = startPictures(
        canvas,
        (answer) => {
          if (answer.type === "ready") root.dataset.film = "";
          if (answer.type !== "unable" || signal.aborted) return;
          stop();
          root.dataset.plain = "";
        },
        signal,
      );
      const engine = startEngine(root, pictures, signal);
      startGlide(engine.moved, signal);
      startLights(root, signal);
      startPoints(root, (forms) => pictures.send({ type: "points", forms }), signal);
      for (const effect of [startFlaps, startGlass, startLiquid]) effect(root, signal);
      root.dataset.motion = "";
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
