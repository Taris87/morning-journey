"use client";

import { useEffect, useState, type RefObject } from "react";
import { REDUCED_MOTION_QUERY } from "./env";

/** Below this scroll position the header is always shown. */
export const HEADER_HIDE_FROM = 400;
const DIRECTION_THRESHOLD = 4;

export interface HeaderScroll {
  y: number;
  delta: number;
  hidden: boolean;
  /** Reduced motion, focus in the header, an open dialog or an anchor jump in progress. */
  locked: boolean;
}

/** Decides whether the header gives way: hide while scrolling down, show again on the way up. */
export function nextHeaderHidden({ y, delta, hidden, locked }: HeaderScroll): boolean {
  if (locked || y < HEADER_HIDE_FROM) return false;
  if (delta > DIRECTION_THRESHOLD) return true;
  if (delta < -DIRECTION_THRESHOLD) return false;
  return hidden;
}

export function isInPageLink(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const link = target.closest<HTMLAnchorElement>("a[href*='#']");
  if (!link) return false;
  return link.pathname === window.location.pathname && link.origin === window.location.origin;
}

/**
 * Hide-on-scroll for the sticky header. It stays put while it holds focus, while a dialog is
 * open, during an anchor jump (until `scrollend`) and with reduced motion.
 */
export function useHeaderAutoHide(enabled: boolean, header: RefObject<HTMLElement | null>) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const media = window.matchMedia(REDUCED_MOTION_QUERY);
    const supportsScrollEnd = "onscrollend" in window;
    let current = false;
    let lastY = Math.max(0, window.scrollY);
    let frame = 0;
    let jumping = false;
    let jumpTimer = 0;

    const apply = (next: boolean) => {
      if (next === current) return;
      current = next;
      setHidden(next);
    };
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      lastY = y;
      const element = header.current;
      const locked =
        media.matches ||
        jumping ||
        Boolean(element?.contains(document.activeElement)) ||
        document.querySelector("dialog[open]") !== null;
      apply(nextHeaderHidden({ y, delta, hidden: current, locked }));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const startJump = () => {
      jumping = true;
      apply(false);
      window.clearTimeout(jumpTimer);
      jumpTimer = window.setTimeout(
        () => {
          jumping = false;
        },
        supportsScrollEnd ? 2000 : 800,
      );
    };
    const onScrollEnd = () => {
      if (!jumping) return;
      jumping = false;
      window.clearTimeout(jumpTimer);
      lastY = Math.max(0, window.scrollY);
    };
    const onClick = (event: MouseEvent) => {
      if (isInPageLink(event.target)) startJump();
    };
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && header.current?.contains(event.target)) apply(false);
    };
    const onMedia = () => {
      if (media.matches) apply(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("hashchange", startJump);
    document.addEventListener("click", onClick, true);
    document.addEventListener("focusin", onFocus);
    media.addEventListener("change", onMedia);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.clearTimeout(jumpTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("hashchange", startJump);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("focusin", onFocus);
      media.removeEventListener("change", onMedia);
    };
  }, [enabled, header]);

  return enabled && hidden;
}
