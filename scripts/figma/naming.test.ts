// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isBrandMark, isDeprecated } from "./naming";

const { icons } = JSON.parse(
  readFileSync(new URL("../../design-data/figma-icons.json", import.meta.url), "utf8"),
) as { icons: { name: string; els: { name: string }[] }[] };

describe("isBrandMark", () => {
  it("matches the brand marks under their old and Tabler-style names", () => {
    for (const n of [
      "WizPilot",
      "wiz-pilot",
      "WizLogo/Slack",
      "WizMobileCart",
      "wiz-mobile-cart",
    ])
      expect(isBrandMark(n)).toBe(true);
    for (const n of ["cart", "pilot", "logout", "wizard"]) expect(isBrandMark(n)).toBe(false);
  });

  it("is the rule extract-icons.js applies inside Figma", () => {
    // The extractor runs in Figma and can't import naming.ts, so it carries a copy of the regex.
    const src = readFileSync(new URL("./extract-icons.js", import.meta.url), "utf8");
    expect(src).toContain(isBrandMark.toString().match(/\/\^.*\/i/)![0]);
  });

  it("kept the background tile of every brand mark that has one", () => {
    // wiz-mobile-cart lost its tile when the extractor's rule missed its new name.
    const cart = icons.find((i) => i.name === "wiz-mobile-cart")!;
    expect(cart.els[0]!.name).toBe("background");
  });
});

describe("isDeprecated", () => {
  it("matches only Figma's deprecated/ folder", () => {
    expect(isDeprecated("deprecated/arrow back")).toBe(true);
    expect(isDeprecated("arrow-back-up")).toBe(false);
  });
});
