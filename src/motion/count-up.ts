import { canObserve, noop, prefersReducedMotion } from "./env";

export interface CountTarget {
  prefix: string;
  value: number;
  decimals: number;
  suffix: string;
}

function separators(locale: string): { decimal: string; group: string } {
  const decimal =
    new Intl.NumberFormat(locale).formatToParts(1.1).find((part) => part.type === "decimal")
      ?.value ?? ".";
  return { decimal, group: decimal === "," ? "." : "," };
}

/** Reads a displayed figure such as "1,3", "1.170" or "11+" in the page language. */
export function parseCount(text: string, locale: string): CountTarget | null {
  const match = /^(\D*?)(\d[\d.,]*)(\D*)$/.exec(text.trim());
  if (!match) return null;
  const [, prefix = "", digits = "", suffix = ""] = match;
  const { decimal, group } = separators(locale);
  const normalised = digits.split(group).join("").replace(decimal, ".");
  const value = Number(normalised);
  if (!Number.isFinite(value)) return null;
  const decimals = normalised.includes(".") ? (normalised.split(".")[1]?.length ?? 0) : 0;
  return { prefix, value, decimals, suffix };
}

/** Formats an intermediate value the same way as the final figure. */
export function formatCount(target: CountTarget, current: number, locale: string): string {
  const number = new Intl.NumberFormat(locale, {
    minimumFractionDigits: target.decimals,
    maximumFractionDigits: target.decimals,
  }).format(current);
  return `${target.prefix}${number}${target.suffix}`;
}

const DURATION = 1000;
const easeOut = (progress: number) => 1 - Math.pow(1 - progress, 3);

/**
 * Number ticker for `[data-count]`. The final figure is in the server HTML and in a sr-only
 * twin; only the visible, aria-hidden copy counts up from zero, once per page view.
 */
export function startCountUp(): () => void {
  if (prefersReducedMotion() || !canObserve()) return noop;
  const items = Array.from(
    document.querySelectorAll<HTMLElement>("[data-count]:not([data-counted])"),
  );
  if (!items.length) return noop;
  const locale = document.documentElement.lang || "de";
  const frames = new Map<HTMLElement, number>();

  const finish = (element: HTMLElement) => {
    element.textContent = element.dataset.count ?? element.textContent;
  };

  const run = (element: HTMLElement) => {
    element.dataset.counted = "";
    const target = parseCount(element.dataset.count ?? "", locale);
    if (!target) return;
    let start = 0;
    const tick = (time: number) => {
      if (!start) start = time;
      const progress = Math.min(1, (time - start) / DURATION);
      if (progress >= 1) {
        frames.delete(element);
        finish(element);
        return;
      }
      element.textContent = formatCount(target, target.value * easeOut(progress), locale);
      frames.set(element, requestAnimationFrame(tick));
    };
    element.textContent = formatCount(target, 0, locale);
    frames.set(element, requestAnimationFrame(tick));
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        run(entry.target as HTMLElement);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  items.forEach((element) => observer.observe(element));

  return () => {
    observer.disconnect();
    frames.forEach((frame, element) => {
      cancelAnimationFrame(frame);
      finish(element);
    });
    frames.clear();
  };
}
