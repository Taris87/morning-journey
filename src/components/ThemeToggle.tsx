"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { withViewTransition } from "@/motion/view-transition";

type Theme = "light" | "dark";

function currentTheme(): Theme {
  const manual = document.documentElement.dataset.theme;
  if (manual === "light" || manual === "dark") return manual;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Switches between light and dark. The first state follows the system via CSS only; the manual
 * choice is kept on <html data-theme> until the page is reloaded (nothing is stored).
 */
export function ThemeToggle({ toDark, toLight }: { toDark: string; toLight: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setTheme(currentTheme());
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const dark = theme === "dark";
  const label = dark ? toLight : toDark;

  return (
    <button
      className="ibtn"
      type="button"
      aria-pressed={dark}
      aria-label={label}
      title={label}
      data-theme-toggle=""
      onClick={() => {
        const next: Theme = currentTheme() === "dark" ? "light" : "dark";
        withViewTransition("theme", () => {
          document.documentElement.dataset.theme = next;
          flushSync(() => setTheme(next));
        });
      }}
    >
      <svg
        className="i-sun"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg
        className="i-moon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
      </svg>
    </button>
  );
}
