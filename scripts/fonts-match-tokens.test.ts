// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fontFamily, textStyles } from "../packages/tokens/src/tokens";

// The tokens name each font family as Figma does; fonts.css must declare that exact name, or
// the browser silently falls back (e.g. every heading in Georgia). Same for each weight in use.
const css = readFileSync(new URL("../packages/fonts/fonts.css", import.meta.url), "utf8");
const faces = [...css.matchAll(/@font-face\s*{([^}]*)}/g)].map(([, body]) => ({
  family: /font-family:\s*"([^"]+)"/.exec(body!)?.[1],
  weight: Number(/font-weight:\s*(\d+)/.exec(body!)?.[1]),
}));
const firstFamily = (stack: string) => /^"([^"]+)"/.exec(stack)?.[1];

describe("fonts.css matches the tokens", () => {
  it("declares every token font family", () => {
    for (const stack of Object.values(fontFamily)) {
      const name = firstFamily(stack);
      expect(
        faces.some((f) => f.family === name),
        `no @font-face for "${name}"`,
      ).toBe(true);
    }
  });

  it("declares every weight a text style uses", () => {
    for (const [style, s] of Object.entries(textStyles)) {
      const name = firstFamily(fontFamily[s.family as keyof typeof fontFamily]);
      expect(
        faces.some((f) => f.family === name && f.weight === s.fontWeight),
        `${style}: no @font-face for "${name}" at ${s.fontWeight}`,
      ).toBe(true);
    }
  });
});
