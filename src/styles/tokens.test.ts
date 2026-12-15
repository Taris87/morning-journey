import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const css = readFileSync(fileURLToPath(new URL("./tokens.css", import.meta.url)), "utf8");

function block(name: string): string[] {
  const match = new RegExp(
    `/\\* dark-assignment:start ${name} \\*/([\\s\\S]*?)/\\* dark-assignment:end ${name} \\*/`,
  ).exec(css);
  if (!match?.[1]) throw new Error(`block ${name} missing`);
  return [...match[1].matchAll(/^\s*(--[a-z0-9-]+|color-scheme):\s*([^;]+);/gm)]
    .map((entry) => `${entry[1]}: ${entry[2]}`)
    .sort();
}

describe("colour tokens", () => {
  it("assigns identical dark values for the system preference and the manual choice", () => {
    const system = block("system");
    expect(system.length).toBeGreaterThan(10);
    expect(block("manual")).toEqual(system);
  });

  it("gives the always-dark application the same dark values", () => {
    expect(block("application")).toEqual(block("system"));
  });

  it("defines a dark source value for every assigned token", () => {
    for (const line of block("manual")) {
      const source = /var\((--d-[a-z0-9-]+)\)/.exec(line)?.[1];
      if (source) expect(css).toContain(`${source}:`);
    }
  });
});
