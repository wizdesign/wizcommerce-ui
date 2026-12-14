// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fingerprint, type DrawnLayer } from "./fingerprint";

interface Icon {
  name: string;
  w: number;
  h: number;
  els: (DrawnLayer & { name: string; strokes: { color?: string }[] })[];
}
const { icons } = JSON.parse(
  readFileSync(new URL("../../design-data/figma-icons.json", import.meta.url), "utf8"),
) as { icons: Icon[] };
// undo: an invisible bounding box and two stroked paths.
const undo = icons.find((i) => i.name === "arrow-back-up")!;
const edit = (change: (icon: Icon) => void) => {
  const icon = structuredClone(undo);
  change(icon);
  return fingerprint(icon);
};

describe("Figma icon fingerprint", () => {
  it("is 16 hex characters and the same on every run", () => {
    expect(fingerprint(undo)).toMatch(/^[0-9a-f]{16}$/);
    expect(fingerprint(structuredClone(undo))).toBe(fingerprint(undo));
  });

  it("ignores what doesn't change the drawing: names, colours, export noise, hidden layers", () => {
    const same = fingerprint(undo);
    expect(edit((i) => (i.els[1]!.name = "Arrow"))).toBe(same);
    expect(edit((i) => (i.els[1]!.strokes = [{ color: "#ff0000" }]))).toBe(same);
    expect(edit((i) => (i.els[1]!.tf = "matrix(1 0 0 1 5.0000001 6)"))).toBe(same);
    expect(edit((i) => i.els.push({ ...i.els[0]!, tf: "matrix(1 0 0 1 2 2)" }))).toBe(same);
  });

  it("changes when the drawing does", () => {
    const same = fingerprint(undo);
    const changed = [
      edit((i) => (i.els[1]!.tf = "matrix(1 0 0 1 5.5 6)")), // moved half a unit
      edit((i) => (i.els[1]!.paths![0]!.d += " L 1 1")), // a new segment
      edit((i) => (i.els[1]!.sw = 1.4)), // thinner stroke
      edit((i) => (i.els[1]!.cap = "SQUARE")), // different line ends
      edit((i) => (i.w = 20)), // smaller frame
      edit((i) => (i.els[0]!.fills = [{}])), // the hidden box now drawn
      edit((i) => i.els.pop()), // a layer removed
    ];
    for (const hash of changed) expect(hash).not.toBe(same);
  });
});
