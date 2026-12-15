"use client";

import { useEffect, useRef } from "react";

/**
 * Glowing rail over the commit graph (scroll.css moves its signal). Its length runs from the
 * first to the last commit dot, measured here because the commits differ in height and the
 * details can be opened.
 */
export function GraphFill() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fill = ref.current;
    const graph = fill?.parentElement?.querySelector<HTMLElement>(".graph");
    if (!fill || !graph) return;
    const update = () => {
      const first = graph.firstElementChild;
      const last = graph.lastElementChild;
      if (!first || !last) return;
      const length = last.getBoundingClientRect().top - first.getBoundingClientRect().top;
      fill.style.height = `${Math.max(0, Math.round(length))}px`;
    };
    update();
    const observer = "ResizeObserver" in window ? new ResizeObserver(update) : null;
    observer?.observe(graph);
    window.addEventListener("resize", update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <span className="graph-fill" aria-hidden="true" ref={ref}>
      <i />
    </span>
  );
}
