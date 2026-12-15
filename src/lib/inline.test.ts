import { createElement, Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { de } from "@/content/de";
import { en } from "@/content/en";
import { flow, renderInline } from "./inline";

const html = (node: ReactNode) => renderToStaticMarkup(createElement(Fragment, null, node));
const NBSP = "\u00a0";

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

describe("tidy line breaks", () => {
  it("keeps short compounds on one line and leaves long ones alone", () => {
    expect(html(flow("Eine E-Mail"))).toBe('Eine <span class="nb">E-Mail</span>');
    expect(html(flow("Die IHK-Abschlussprüfung"))).toBe("Die IHK-Abschlussprüfung");
  });

  it("ties the last word of a longer text to the one before it", () => {
    expect(html(flow("Alle Inhalte lassen sich ganz leicht ändern."))).toBe(
      `Alle Inhalte lassen sich ganz leicht${NBSP}ändern.`,
    );
    expect(html(flow("Zwei Wörter"))).toBe("Zwei Wörter");
  });

  it("never starts a line with a separating dot", () => {
    expect(html(flow("React · Vite"))).toBe(`React${NBSP}· Vite`);
  });

  it("changes nothing but spaces and markup", () => {
    for (const text of [...strings(de), ...strings(en)]) {
      const plain = html(renderInline(text))
        .replace(/<br\/?>/g, "\n")
        .replace(/<[^>]+>/g, "");
      const expected = html(text.replaceAll("**", ""));
      expect(plain.replaceAll(NBSP, " ")).toBe(expected.replaceAll(NBSP, " "));
    }
  });
});

describe("voice of the texts", () => {
  it("has no dashes between words and no references to project documents", () => {
    for (const text of [...strings(de), ...strings(en)]) {
      expect(text).not.toMatch(/[^\d.] – |—/);
      expect(text).not.toMatch(/laut Projekt|according to the project/i);
    }
  });
});
