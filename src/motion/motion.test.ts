import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { de } from "@/content/de";
import { en } from "@/content/en";
import { formatCount, parseCount } from "./count-up";
import { HEADER_HIDE_FROM, nextHeaderHidden } from "./header";
import { startReveal } from "./reveal";
import { signalEnd, startWorkflowSignal } from "./workflow";

describe("count-up figures", () => {
  for (const [locale, dictionary] of [
    ["de", de],
    ["en", en],
  ] as const) {
    it(`reproduces every ${locale} key figure exactly at the end`, () => {
      for (const metric of dictionary.profile.metrics) {
        const target = parseCount(metric.value, locale);
        expect(target, metric.value).not.toBeNull();
        expect(formatCount(target!, target!.value, locale)).toBe(metric.value);
      }
    });
  }

  it("reads decimals and thousands in the page language", () => {
    expect(parseCount("1,3", "de")).toMatchObject({ value: 1.3, decimals: 1 });
    expect(parseCount("1.3", "en")).toMatchObject({ value: 1.3, decimals: 1 });
    expect(parseCount("1.170", "de")).toMatchObject({ value: 1170, decimals: 0 });
    expect(parseCount("1,170", "en")).toMatchObject({ value: 1170, decimals: 0 });
    expect(parseCount("11+", "de")).toMatchObject({ value: 11, suffix: "+" });
    expect(parseCount("n/a", "de")).toBeNull();
  });

  it("formats intermediate values with the final number of decimals", () => {
    const target = parseCount("1,3", "de")!;
    expect(formatCount(target, 0, "de")).toBe("0,0");
    expect(formatCount(parseCount("11+", "en")!, 4.4, "en")).toBe("4+");
  });
});

describe("header hide-on-scroll", () => {
  const below = HEADER_HIDE_FROM + 200;

  it("hides while scrolling down and returns on the way up", () => {
    expect(nextHeaderHidden({ y: below, delta: 12, hidden: false, locked: false })).toBe(true);
    expect(nextHeaderHidden({ y: below, delta: -12, hidden: true, locked: false })).toBe(false);
  });

  it("ignores tiny movements", () => {
    expect(nextHeaderHidden({ y: below, delta: 2, hidden: false, locked: false })).toBe(false);
    expect(nextHeaderHidden({ y: below, delta: -2, hidden: true, locked: false })).toBe(true);
  });

  it("always shows near the top and while locked", () => {
    expect(nextHeaderHidden({ y: 100, delta: 40, hidden: false, locked: false })).toBe(false);
    expect(nextHeaderHidden({ y: below, delta: 40, hidden: false, locked: true })).toBe(false);
  });
});

describe("workflow signal", () => {
  const node = (state?: string) =>
    ({ dataset: state ? { state } : {} }) as { dataset: DOMStringMap };

  it("ends on the current step, or on the last node when there is none", () => {
    const nodes = [node(), node(), node(), node("current"), node(), node("open")];
    expect(signalEnd(nodes)).toBe(nodes[3]);
    const plain = [node(), node()];
    expect(signalEnd(plain)).toBe(plain[1]);
  });

  it("marks exactly one current and one open step in the hero, the same in both languages", () => {
    for (const dictionary of [de, en]) {
      expect(dictionary.hero.workflow.nodes.map((item) => item.state ?? "")).toEqual([
        "",
        "",
        "",
        "current",
        "",
        "open",
      ]);
    }
  });
});

describe("motion layers without browser APIs", () => {
  it("do nothing (and do not throw) without a window", () => {
    expect(() => startReveal()()).not.toThrow();
    expect(() => startWorkflowSignal()()).not.toThrow();
  });
});

describe("motion styles", () => {
  const css = readFileSync(fileURLToPath(new URL("../styles/motion.css", import.meta.url)), "utf8");

  it("loop only the surname fill", () => {
    const loops = css.match(/^.*\binfinite\b.*$/gm) ?? [];
    expect(loops).toHaveLength(1);
    expect(loops[0]).toMatch(/^\s*animation: surname-fill /);
  });

  it("keep hidden start states behind html.rv-on and inside the no-preference query", () => {
    const start = css.indexOf("@media (prefers-reduced-motion: no-preference)");
    expect(start).toBeGreaterThan(-1);
    for (const match of css.matchAll(/^[^\n{]*:not\(\.is-in\)[^\n{]*\{/gm)) {
      expect(match[0]).toContain(".rv-on");
      expect(match.index).toBeGreaterThan(start);
    }
  });
});
