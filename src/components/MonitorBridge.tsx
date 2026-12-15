"use client";

import { useEffect } from "react";
import { MONITOR, acceptNavigateMessage } from "@/lib/monitor";
import { forwardEntryToParent } from "@/motion/scene-entry";

/**
 * Scrolls only the monitor document to a section. scrollIntoView or fragment navigation would
 * also move the embedding page, so the offset is computed by hand (header + 8 px).
 */
function navigateToSection(id: string, focusHeading: boolean) {
  const target = document.getElementById(id);
  if (!target) return;
  const top = target.getBoundingClientRect().top + window.scrollY - MONITOR.header - 8;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  if (focusHeading) {
    const heading = target.querySelector<HTMLElement>("h2[tabindex='-1']") ?? target;
    heading.focus({ preventScroll: true });
  }
}

/**
 * Message receiver, in-page link handling and scroll-entry forwarding of the monitor route
 * (runs inside the iframe).
 */
export function MonitorBridge() {
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const target = acceptNavigateMessage(event, {
        parent: window.parent === window ? null : window.parent,
        origin: window.location.origin,
      });
      if (target) navigateToSection(target, true);
    };
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const raw = link.getAttribute("href") ?? "";
      if (raw.length < 2) return;
      let id = raw.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // keep the raw value
      }
      if (!document.getElementById(id)) return;
      event.preventDefault();
      navigateToSection(id, false);
    };
    window.addEventListener("message", onMessage);
    document.addEventListener("click", onClick, true);
    // Scrolling down over the monitor is the scroll entry of the scene, not a scroll in here.
    const stopForwarding = forwardEntryToParent();
    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("click", onClick, true);
      stopForwarding();
    };
  }, []);
  return null;
}
