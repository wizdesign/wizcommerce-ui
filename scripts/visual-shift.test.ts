import { describe, expect, it } from "vitest";
import pixelmatch from "pixelmatch";
import { bestShift, forgiveHorizontalShift, SHIFT_COLOR } from "./visual-shift";

const W = 60;
const H = 4;

/** A white W×H image; `ink(x)` gives the grey level (0 black … 255 white) of column x. */
function image(ink: (x: number) => number): Uint8Array {
  const d = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = ink(x);
      d[i + 3] = 255;
    }
  return d;
}

/** A black bar from `start` (may be fractional) `width` px wide, edges blended like text AA. */
const bar =
  (start: number, width = 6) =>
  (x: number) => {
    const cover = Math.max(0, Math.min(x + 1, start + width) - Math.max(x, start));
    return Math.round(255 * (1 - cover));
  };

function compare(figma: Uint8Array, story: Uint8Array, radius = 2) {
  const diff = new Uint8Array(W * H * 4);
  const raw = pixelmatch(figma, story, diff, W, H, { threshold: 0.1, includeAA: true });
  const r = forgiveHorizontalShift(figma, story, diff, W, H, radius, 26);
  return { raw, ...r, diff };
}

describe("forgiveHorizontalShift", () => {
  it("forgives a bar shifted by a fraction of a pixel", () => {
    const r = compare(image(bar(10)), image(bar(10.88)));
    expect(r.raw).toBeGreaterThan(0);
    expect(r.remaining).toBe(0);
    expect(r.forgiven).toBe(r.raw);
  });

  it("forgives a fractional shift up to just under 1 CSS px (2 device px)", () => {
    expect(compare(image(bar(10)), image(bar(11.75))).remaining).toBe(0);
    expect(compare(image(bar(10)), image(bar(8.5))).remaining).toBe(0);
  });

  it("counts padding that's 1 CSS px too small or too big (a whole 2 device px shift)", () => {
    for (const start of [8, 12]) {
      const r = compare(image(bar(10)), image(bar(start)));
      expect(r.raw).toBeGreaterThan(0);
      expect(r.remaining).toBe(r.raw);
    }
  });

  it("counts a 2 px border drawn where Figma has 1 px (2 vs 4 device px)", () => {
    // A card's left border, then its text 16 CSS px in; the thicker border pushes the text over.
    const card = (border: number) => (x: number) =>
      x < border ? 120 : bar(border + 32 - 2 * 1, 6)(x);
    const r = compare(image(card(2)), image(card(4)));
    expect(r.raw).toBeGreaterThan(0);
    expect(r.remaining).toBe(r.raw);
  });

  it("counts a shift bigger than the radius", () => {
    expect(compare(image(bar(10)), image(bar(14))).remaining).toBeGreaterThan(0);
  });

  it("counts a missing thin line", () => {
    const r = compare(
      image(bar(10, 1)),
      image(() => 255),
    );
    expect(r.raw).toBeGreaterThan(0);
    expect(r.remaining).toBe(r.raw);
  });

  it("counts an extra thin line", () => {
    expect(
      compare(
        image(() => 255),
        image(bar(10, 1)),
      ).remaining,
    ).toBeGreaterThan(0);
  });

  it("counts a colour change", () => {
    const r = compare(
      image(bar(10)),
      image((x) => (bar(10)(x) === 0 ? 128 : bar(10)(x))),
    );
    expect(r.remaining).toBeGreaterThan(0);
  });

  it("forgives nothing at radius 0, and paints forgiven pixels in the diff", () => {
    const off = compare(image(bar(10)), image(bar(10.88)), 0);
    expect(off.forgiven).toBe(0);
    expect(off.remaining).toBe(off.raw);
    const on = compare(image(bar(10)), image(bar(10.88)));
    const painted = [...Array(W * H).keys()].filter(
      (p) => on.diff[p * 4] === SHIFT_COLOR[0] && on.diff[p * 4 + 1] === SHIFT_COLOR[1],
    ).length;
    expect(painted).toBe(on.forgiven);
  });

  it("measures a run's shift in quarter device pixels", () => {
    expect(bestShift(image(bar(10)), image(bar(11.75)), W, 0, 6, 22, 2)).toBe(1.75);
    expect(bestShift(image(bar(10)), image(bar(12)), W, 0, 6, 22, 2)).toBe(2);
    expect(bestShift(image(bar(10)), image(bar(10)), W, 0, 6, 22, 2)).toBe(0);
  });
});
