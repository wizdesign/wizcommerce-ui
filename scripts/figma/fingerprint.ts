import { createHash } from "node:crypto";

/** The parts of a layer in design-data/figma-icons.json that change what it draws. */
export interface DrawnLayer {
  type?: string;
  tf: string;
  opacity?: number;
  fills: unknown[];
  strokes: unknown[];
  sw?: number;
  cap?: string;
  join?: string;
  dash?: number[];
  w?: number;
  h?: number;
  rx?: number;
  paths?: { d: string; rule: string }[];
  fillGeo?: { d: string; rule: string }[];
}

const round = (n: number) => Math.round(n * 1000) / 1000;
/** Rounds every number in a path or transform to 3 decimals, so export noise doesn't count. */
const nums = (s: string) =>
  s.replace(/-?\d+(\.\d+)?(e-?\d+)?/gi, (n) => String(round(Number(n))));
const geo = (g?: { d: string; rule: string }[]) => g?.map((p) => [nums(p.d), p.rule]);

/**
 * A short hash of what a Figma icon draws: its frame size and each visible layer's geometry,
 * transform and stroke. Names, ids and colours don't count, and numbers are rounded to 3
 * decimals, so re-exporting an unchanged icon gives the same hash.
 *
 * `pnpm map-icons` stores it in design-data/tabler-map.json, and `pnpm icons` refuses to run
 * when an icon no longer matches, so a redrawn icon is always re-checked against Tabler.
 */
export function fingerprint(icon: { w: number; h: number; els: DrawnLayer[] }): string {
  const layers = icon.els
    .filter((e) => e.fills.length > 0 || e.strokes.length > 0)
    .map((e) => ({
      type: e.type,
      tf: nums(e.tf),
      opacity: e.opacity === undefined ? undefined : round(e.opacity),
      fill: e.fills.length > 0,
      stroke:
        e.strokes.length > 0
          ? [round(e.sw ?? 1), e.cap ?? null, e.join ?? null, e.dash?.map(round) ?? null]
          : null,
      box: e.w === undefined ? undefined : [round(e.w), round(e.h ?? 0), round(e.rx ?? 0)],
      paths: geo(e.paths),
      fillGeo: geo(e.fillGeo),
    }));
  const drawing = JSON.stringify({ w: round(icon.w), h: round(icon.h), layers });
  return createHash("sha256").update(drawing).digest("hex").slice(0, 16);
}
