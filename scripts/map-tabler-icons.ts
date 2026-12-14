/**
 * Decides which Figma icons are drawn by Tabler (@tabler/icons-react) and which stay generated
 * from Figma, and writes the result to design-data/tabler-map.json. `pnpm icons` reads that file.
 *
 * Most of the Figma Iconography page is Tabler's outline set, sometimes under a product name
 * (undo is Tabler's arrow-back-up) or under another Tabler icon's name (edit is Tabler's pencil).
 * This script renders every Figma icon and every Tabler outline icon and scores how much of each
 * one's ink lies within 1 px of the other's (1 = identical), in two passes:
 *
 * - At 48 px it finds the Tabler icons close to each Figma icon. 1 px there is half a unit of the
 *   24-unit grid, so this pass also matches drawings that differ a little (grid-view's sharp
 *   6.5-unit squares and Tabler layout-grid's rounded 6-unit ones score 0.985).
 * - At 96 px, where 1 px is a quarter unit, it re-scores every one of those candidates (and the
 *   same-named Tabler icon). Only this strict score decides a swap, and it must be exact: all of
 *   each icon's ink within a quarter unit of the other's. Small shapes that differ still score
 *   high (forking's circles against Tabler sitemap's rounded squares: 0.985), so nothing less
 *   counts. The closest icon at 48 px isn't always the exact one: transform scores 1 there
 *   against both Tabler's shape and Tabler's vector, but only vector is exact.
 *
 * Then, per Figma icon:
 *
 * - Exact strict score: Tabler draws it. The same-named Tabler icon wins when it qualifies.
 * - Otherwise it stays generated from Figma, and the map records its closest Tabler icon and
 *   both scores. A score can't tell a drifted copy from an unrelated shape (mirror scores 0.873
 *   against Tabler's square-letter-i), so design decides which Tabler drawings to adopt: add
 *   them to APPROVED below and re-run.
 *
 * Only 24 px icons whose strokes are all 1.5 px can move to Tabler, so a swap never changes an
 * icon's size or weight. Brand marks always stay.
 *
 * Each entry also stores a fingerprint of the Figma drawing it was decided on, and pnpm icons
 * stops when a drawing no longer matches, so a redrawn icon is always re-checked. Re-run when
 * design-data/figma-icons.json or the Tabler version changes. It needs Playwright's Chromium.
 * Usage: pnpm map-icons
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { fingerprint, type DrawnLayer } from "./figma/fingerprint";
import { isBrandMark, isDeprecated, kebab } from "./figma/naming";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FIGMA = resolve(root, "design-data/figma-icons.json");
const OUT = resolve(root, "design-data/tabler-map.json");

/** Tabler drawings design has approved for icons that aren't exact copies: Wiz name → Tabler name. */
const APPROVED: Record<string, string> = {};
/** Matches design wants kept as drawn in Figma, though they score as Tabler's. */
const KEEP_FIGMA = new Set<string>([]);

/** Strict score that counts as the same drawing: exact, give or take rounding. */
const EXACT = 0.999;
/** 48 px score worth re-checking at 96 px. */
const CANDIDATE = 0.85;

const require = createRequire(import.meta.url);
const tablerDir = dirname(require.resolve("@tabler/icons/package.json"));
const tablerVersion = (
  JSON.parse(readFileSync(resolve(tablerDir, "package.json"), "utf8")) as { version: string }
).version;
const tabler = JSON.parse(
  readFileSync(resolve(tablerDir, "tabler-nodes-outline.json"), "utf8"),
) as Record<string, [string, Record<string, string>][]>;

interface FigmaIcon {
  name: string;
  w: number;
  h: number;
  els: DrawnLayer[];
}
// Retired `deprecated/…` icons get no component, so they need no decision.
const icons = (JSON.parse(readFileSync(FIGMA, "utf8")) as { icons: FigmaIcon[] }).icons.filter(
  (icon) => !isDeprecated(icon.name),
);

const esc = (s: string | number) =>
  String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const CAP: Record<string, string> = { ROUND: "round", SQUARE: "square", NONE: "butt" };

function figmaSvg(icon: FigmaIcon) {
  const parts: string[] = [];
  for (const e of icon.els) {
    const stroke = e.strokes.length > 0 && e.sw;
    const fill = e.fills.length > 0;
    if (!stroke && !fill) continue;
    const paint =
      `transform="${esc(e.tf)}" fill="${fill ? "#000" : "none"}"` +
      (stroke
        ? ` stroke="#000" stroke-width="${e.sw}" stroke-linecap="${CAP[e.cap ?? "NONE"] ?? "round"}" stroke-linejoin="${(e.join ?? "round").toLowerCase()}"`
        : "");
    // The same layers pnpm icons draws: paths, rectangles, and outlined text.
    if (e.type === "RECTANGLE")
      parts.push(`<rect width="${e.w}" height="${e.h}" rx="${e.rx ?? 0}" ${paint}/>`);
    for (const p of e.paths ?? e.fillGeo ?? []) {
      const rule = p.rule === "EVENODD" ? ` fill-rule="evenodd"` : "";
      parts.push(`<path d="${esc(p.d)}"${rule} ${paint}/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${icon.w} ${icon.h}" width="PX" height="PX">${parts.join("")}</svg>`;
}

function tablerSvg(nodes: [string, Record<string, string>][]) {
  const inner = nodes
    .map(([tag, attrs]) => {
      const a = Object.entries(attrs)
        .filter(([k]) => k !== "key")
        .map(([k, v]) => `${k}="${esc(v)}"`)
        .join(" ");
      return `<${tag} ${a}/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="PX" height="PX" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
}

/** Why an icon can't move to Tabler whatever it scores, or null if it can. */
function ineligible(icon: FigmaIcon): string | null {
  if (isBrandMark(icon.name)) return "brand mark";
  const px = (n: number) => Math.round(n * 100) / 100;
  if (px(icon.w) !== 24 || px(icon.h) !== 24) return `${px(icon.w)}×${px(icon.h)} px, not 24`;
  const widths = icon.els.filter((e) => e.strokes.length && e.sw).map((e) => px(e.sw!));
  if (widths.some((w) => w !== 1.5)) return `stroke ${[...new Set(widths)].join("/")} px`;
  return null;
}

const figmaItems = icons.map((icon) => ({ name: kebab(icon.name), svg: figmaSvg(icon) }));
const tablerItems = Object.entries(tabler).map(([name, nodes]) => ({
  name,
  svg: tablerSvg(nodes),
}));

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent("<html><body></body></html>");
// tsx compiles the evaluated function with esbuild's name helper, which the page lacks.
await page.evaluate("globalThis.__name = (fn) => fn");
const scored = await page.evaluate(
  async ({ figmaItems, tablerItems, candidate }) => {
    const canvases = new Map<number, OffscreenCanvasRenderingContext2D>();
    async function raster(template: string, S: number) {
      const img = new Image();
      img.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(template.replace(/PX/g, String(S)));
      try {
        await img.decode();
      } catch {
        return null;
      }
      if (!canvases.has(S))
        canvases.set(
          S,
          new OffscreenCanvas(S, S).getContext("2d", { willReadFrequently: true })!,
        );
      const ctx = canvases.get(S)!;
      ctx.clearRect(0, 0, S, S);
      ctx.drawImage(img, 0, 0, S, S);
      const a = ctx.getImageData(0, 0, S, S).data;
      const bits = new Uint8Array(S * S);
      let on = 0;
      for (let i = 0; i < S * S; i++)
        if (a[i * 4 + 3]! > 96) {
          bits[i] = 1;
          on++;
        }
      // A copy grown by 1 px, so a 1 px shift or a slightly different join isn't a miss.
      const near = new Uint8Array(S * S);
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          if (!bits[y * S + x]) continue;
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const X = x + dx;
              const Y = y + dy;
              if (X >= 0 && Y >= 0 && X < S && Y < S) near[Y * S + X] = 1;
            }
        }
      return { bits, near, on };
    }
    type Raster = NonNullable<Awaited<ReturnType<typeof raster>>>;
    // Share of each icon's ink within 1 px of the other's; the lower of the two.
    function score(a: Raster, b: Raster) {
      if (!a.on || !b.on) return 0;
      let ab = 0;
      let ba = 0;
      for (let i = 0; i < a.bits.length; i++) {
        if (a.bits[i] && b.near[i]) ab++;
        if (b.bits[i] && a.near[i]) ba++;
      }
      return Math.min(ab / a.on, ba / b.on);
    }
    async function strict(figma: string, tablerName: string) {
      const t = tablerItems.find((x) => x.name === tablerName);
      const [a, b] = [await raster(figma, 96), t && (await raster(t.svg, 96))];
      return a && b ? score(a, b) : 0;
    }
    const tablerRasters: (Raster & { name: string })[] = [];
    for (const t of tablerItems) {
      const r = await raster(t.svg, 48);
      if (r) tablerRasters.push({ name: t.name, ...r });
    }
    type Scores = { loose: number; strict: number };
    const out: {
      name: string;
      same: Scores | null;
      best: (Scores & { tabler: string }) | null;
    }[] = [];
    for (const f of figmaItems) {
      const r = await raster(f.svg, 48);
      if (!r) {
        out.push({ name: f.name, same: null, best: null });
        continue;
      }
      let same: number | null = null;
      let top: [number, string] = [0, ""];
      const close: [number, string][] = [];
      for (const t of tablerRasters) {
        const s = score(r, t);
        if (t.name === f.name) same = s;
        if (s >= candidate) close.push([s, t.name]);
        if (s > top[0] || (s === top[0] && t.name < top[1])) top = [s, t.name];
      }
      // Re-score every close candidate (or the closest, when none is close) at 96 px. Ties go to
      // the alphabetically first name, so re-runs agree.
      let best: Scores & { tabler: string } = { tabler: "", loose: 0, strict: -1 };
      for (const [loose, name] of close.length ? close : [top]) {
        const s = await strict(f.svg, name);
        if (s > best.strict || (s === best.strict && name < best.tabler))
          best = { tabler: name, loose, strict: s };
      }
      out.push({
        name: f.name,
        same: same === null ? null : { loose: same, strict: await strict(f.svg, f.name) },
        best,
      });
    }
    return { rendered: tablerRasters.length, icons: out };
  },
  { figmaItems, tablerItems, candidate: CANDIDATE },
);
await browser.close();

type Entry =
  | { source: "tabler"; tabler: string; score: number; approved?: true; drawing: string }
  | {
      source: "figma";
      reason: string;
      closest?: string;
      score?: number;
      strict?: number;
      drawing: string;
    };
const round = (n: number) => Math.round(n * 1000) / 1000;
const map: Record<string, Entry> = {};
for (const [i, s] of scored.icons.entries()) {
  const icon = icons[i]!;
  const why = ineligible(icon);
  // What the Figma drawing was when this was decided: pnpm icons checks it is unchanged.
  const drawing = fingerprint(icon);
  // For icons that stay: the closest Tabler icon, its 48 px score and its strict score.
  const closest = s.best
    ? { closest: s.best.tabler, score: round(s.best.loose), strict: round(s.best.strict) }
    : {};
  if (why) map[s.name] = { source: "figma", reason: why, ...closest, drawing };
  else if (APPROVED[s.name]) {
    const t = APPROVED[s.name]!;
    if (!tabler[t]) throw new Error(`APPROVED: Tabler has no outline icon "${t}"`);
    map[s.name] = {
      source: "tabler",
      tabler: t,
      score: round(s.best?.strict ?? 0),
      approved: true,
      drawing,
    };
  } else if (KEEP_FIGMA.has(s.name))
    map[s.name] = { source: "figma", reason: "kept", ...closest, drawing };
  else if (s.same && s.same.strict >= EXACT)
    map[s.name] = { source: "tabler", tabler: s.name, score: round(s.same.strict), drawing };
  else if (s.best && s.best.strict >= EXACT)
    map[s.name] = {
      source: "tabler",
      tabler: s.best.tabler,
      score: round(s.best.strict),
      drawing,
    };
  else map[s.name] = { source: "figma", reason: "custom", ...closest, drawing };
}

const sorted = Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(
  OUT,
  JSON.stringify(
    {
      note: "Generated by scripts/map-tabler-icons.ts (pnpm map-icons). Read by pnpm icons.",
      tabler: tablerVersion,
      icons: sorted,
    },
    null,
    1,
  ) + "\n",
);

const all = Object.entries(sorted);
const of = (f: (e: Entry) => boolean) => all.filter(([, e]) => f(e)).map(([n]) => n);
const toTabler = of((e) => e.source === "tabler");
const renamed = all.filter(([n, e]) => e.source === "tabler" && e.tabler !== n);
const fromFigma = of((e) => e.source === "figma");
console.log(
  `Tabler ${tablerVersion}: ${scored.rendered} outline icons; Figma: ${icons.length}`,
);
console.log(`Drawn by Tabler: ${toTabler.length} (${renamed.length} under another name)`);
console.log(
  `Stay generated from Figma: ${fromFigma.length} (the map records each one's closest Tabler icon)`,
);
