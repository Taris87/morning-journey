import { describe, expect, it } from "vitest";
import { de } from "@/content/de";
import { en } from "@/content/en";
import { statementWords } from "@/lib/statement";
import { exitProgress, pageProgress, pinProgress, stepOf, viewProgress } from "./scroll-scenes";

describe("scroll scene progress", () => {
  it("measures an element's way through the viewport", () => {
    // Top edge just entering at the bottom of a 900 px viewport.
    expect(viewProgress(900, 300, 900)).toBe(0);
    // Bottom edge just leaving at the top.
    expect(viewProgress(-300, 300, 900)).toBe(1);
    expect(viewProgress(300, 300, 900)).toBeCloseTo(0.5);
    expect(viewProgress(2000, 300, 900)).toBe(0);
    expect(viewProgress(-2000, 300, 900)).toBe(1);
  });

  it("measures how far the hero has been scrolled away", () => {
    expect(exitProgress(60, 800)).toBe(0);
    expect(exitProgress(-400, 800)).toBe(0.5);
    expect(exitProgress(-1200, 800)).toBe(1);
  });

  it("measures the way through a pinned track", () => {
    // Track of 2700 px in a 900 px viewport: 1800 px of travel.
    expect(pinProgress(200, 2700, 900)).toBe(0);
    expect(pinProgress(-900, 2700, 900)).toBe(0.5);
    expect(pinProgress(-1800, 2700, 900)).toBe(1);
    // A track no taller than the viewport has nothing to pin.
    expect(pinProgress(10, 600, 900)).toBe(0);
    expect(pinProgress(-10, 600, 900)).toBe(1);
  });

  it("measures the reading progress of the page", () => {
    expect(pageProgress(0, 5000, 1000)).toBe(0);
    expect(pageProgress(2000, 5000, 1000)).toBe(0.5);
    expect(pageProgress(4000, 5000, 1000)).toBe(1);
    expect(pageProgress(0, 800, 1000)).toBe(0);
  });

  it("splits a progress range into steps", () => {
    expect(stepOf(0, 3)).toBe(0);
    expect(stepOf(0.34, 3)).toBe(1);
    expect(stepOf(0.99, 3)).toBe(2);
    expect(stepOf(1, 3)).toBe(2);
    expect(stepOf(0.5, 1)).toBe(0);
  });
});

describe("statement", () => {
  it("highlights the words in asterisks and keeps the punctuation", () => {
    expect(statementWords("Über *Produktion* und *lokale Sprachmodelle*.")).toEqual([
      { text: "Über", accent: false },
      { text: "Produktion", accent: true },
      { text: "und", accent: false },
      { text: "lokale", accent: true },
      { text: "Sprachmodelle.", accent: true },
    ]);
  });

  it("reads the same plain text as the dictionary entry in both languages", () => {
    for (const dictionary of [de, en]) {
      const plain = dictionary.statement.text.replace(/\*/g, "");
      const words = statementWords(dictionary.statement.text);
      expect(words.map((word) => word.text).join(" ")).toBe(plain);
      expect(words.some((word) => word.accent)).toBe(true);
    }
  });
});

describe("career stage", () => {
  it("points every chapter at an existing career entry", () => {
    for (const dictionary of [de, en]) {
      const ids = dictionary.career.items.map((item) => item.id);
      for (const chapter of dictionary.career.stage.chapters) expect(ids).toContain(chapter);
    }
  });
});
