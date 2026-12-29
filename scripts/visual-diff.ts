/**
 * Visual regression: Storybook story vs Figma export, pixel for pixel at 2×.
 *
 * Inputs: design-data/figma-png/<Component>/manifest.json, written when a component's variants
 * are exported from Figma at 2× (see scripts/figma/README.md):
 *   [{ "variant": "Type=Primary, Size=md, State=Default", "nodeId": "440:120",
 *      "file": "type-primary-size-md-state-default.png", "storyId": "atoms-wizbutton--…" }]
 *
 * For each entry it opens the story in Storybook (default http://127.0.0.1:6006, set
 * STORYBOOK_URL to change), screenshots the rendered component at deviceScaleFactor 2 and
 * diffs it against the Figma PNG with pixelmatch.
 *
 * Differing pixels that a horizontal shift of under --shift CSS px explains (Figma rounds
 * auto-width text up to whole pixels, so what follows a label sits a fraction of a pixel off) are
 * forgiven and listed separately; a shift of a whole CSS px (a padding, gap or border 1 px off)
 * still counts. See scripts/visual-shift.ts. --shift 0 turns that off.
 *
 * Output: reports/visual/<Component>/{actual,diff}/*.png and reports/visual/<Component>/report.md.
 * In diff images red pixels count, orange ones are forgiven shifts, yellow ones anti-aliasing.
 * Exit code 1 when any variant differs, so it can gate CI.
 *
 * Usage: pnpm visual [ComponentName …] [--threshold 0.1] [--max-diff-percent 0.1] [--shift 1]
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "playwright";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { DIFF_COLOR, forgiveHorizontalShift } from "./visual-shift";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FIGMA_DIR = resolve(root, "design-data/figma-png");
const REPORT_DIR = resolve(root, "reports/visual");
const BASE = process.env.STORYBOOK_URL ?? "http://127.0.0.1:6006";

interface Entry {
  variant: string;
  nodeId: string;
  file: string;
  /** Either a story id, or the story's title + name (looked up in Storybook's index). */
  storyId?: string;
  story?: { title: string; name: string };
  /** Mode to render in; defaults to light. */
  mode?: "light" | "dark";
  /** Density the story should render at; defaults to the story's own parameter. */
  density?: "desktop" | "tablet" | "mobile";
  /** Story args, e.g. { name: "plus" }, passed in the URL. */
  args?: Record<string, string>;
}
interface Result {
  variant: string;
  storyId: string;
  status: "match" | "diff" | "size" | "missing";
  /** Differing pixels that count (after forgiving sub-pixel shifts). */
  diffPixels: number;
  diffPercent: number;
  /** Differing pixels a ≤ --shift horizontal shift explains. */
  shiftPixels: number;
  figmaSize: string;
  storySize: string;
}

const args = process.argv.slice(2);
const flag = (name: string, fallback: number) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : fallback;
};
const threshold = flag("--threshold", 0.1);
// Chrome and Figma rasterise stroke joins slightly differently, which shows up as 1–2 edge pixels
// on an icon. Up to 0.1% of pixels may differ by default; the report always lists exact counts.
const maxDiffPercent = flag("--max-diff-percent", 0.1);
// Figma rounds auto-width text up to whole pixels, so content after a label can sit up to 1 px
// off horizontally (always a fraction: a whole-pixel shift is still counted, see visual-shift.ts).
// Exports and screenshots are 2×, so 1 CSS px is 2 device pixels.
const SCALE = 2;
const shift = flag("--shift", 1);
const shiftRadius = Math.round(shift * SCALE);
// Colour slack for the shift check, matched to pixelmatch's threshold (0.1 → 26 of 255).
const shiftSlack = Math.round(threshold * 255);
const only = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));

const components = existsSync(FIGMA_DIR)
  ? readdirSync(FIGMA_DIR).filter((c) => existsSync(resolve(FIGMA_DIR, c, "manifest.json")))
  : [];
const todo = only.length ? components.filter((c) => only.includes(c)) : components;
if (!todo.length) {
  console.log("Nothing to compare: no design-data/figma-png/<Component>/manifest.json found.");
  process.exit(0);
}

/**
 * Composites a PNG onto the canvas colour so a transparent export and an opaque one compare by
 * what a person sees, not by alpha bookkeeping.
 */
function flatten(png: PNG, bg = [255, 255, 255]): PNG {
  const d = png.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3]! / 255;
    for (let c = 0; c < 3; c++) d[i + c] = Math.round(d[i + c]! * a + bg[c]! * (1 - a));
    d[i + 3] = 255;
  }
  return png;
}

async function shoot(page: Page, e: Entry): Promise<Buffer | null> {
  const globals = [`mode:${e.mode ?? "light"}`, e.density ? `density:${e.density}` : ""]
    .filter(Boolean)
    .join(";");
  const storyArgs = Object.entries(e.args ?? {})
    .map(([k, v]) => `${k}:${encodeURIComponent(v)}`)
    .join(";");
  const id = resolveId(e);
  if (!id) return null;
  const url = `${BASE}/iframe.html?id=${id}&viewMode=story&globals=${globals}${storyArgs ? `&args=${storyArgs}` : ""}`;
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  // Figma exports have no page behind them; drop the canvas colour CssBaseline paints.
  await page.addStyleTag({ content: "html, body { background: transparent !important; }" });
  // Stories render the component as the only child of a padding-free wrapper.
  const target = page
    .locator("#storybook-root [data-visual-target], #storybook-root > *")
    .first();
  if (!(await target.count())) return null;
  return target.screenshot({ animations: "disabled", omitBackground: true });
}

// Story title + name → id, from Storybook's own index.
const index = (await (await fetch(`${BASE}/index.json`)).json()) as {
  entries: Record<string, { id: string; title: string; name: string; type: string }>;
};
const storyIds = new Map(
  Object.values(index.entries)
    .filter((e) => e.type === "story")
    .map((e) => [`${e.title}::${e.name}`, e.id]),
);
const resolveId = (e: Entry) =>
  e.storyId ?? (e.story ? storyIds.get(`${e.story.title}::${e.story.name}`) : undefined);

const browser = await chromium.launch();
const context = await browser.newContext({
  deviceScaleFactor: 2,
  viewport: { width: 1280, height: 900 },
});
const page = await context.newPage();
let failed = 0;

for (const component of todo) {
  const manifest = JSON.parse(
    readFileSync(resolve(FIGMA_DIR, component, "manifest.json"), "utf8"),
  ) as Entry[];
  const outDir = resolve(REPORT_DIR, component);
  for (const sub of ["actual", "diff"]) mkdirSync(resolve(outDir, sub), { recursive: true });
  const results: Result[] = [];

  for (const e of manifest) {
    const figmaPng = flatten(
      PNG.sync.read(readFileSync(resolve(FIGMA_DIR, component, e.file))),
    );
    const shot = await shoot(page, e);
    if (!shot) {
      results.push({
        variant: e.variant,
        storyId: resolveId(e) ?? `${e.story?.title} / ${e.story?.name}`,
        status: "missing",
        diffPixels: 0,
        diffPercent: 100,
        shiftPixels: 0,
        figmaSize: `${figmaPng.width}×${figmaPng.height}`,
        storySize: "—",
      });
      continue;
    }
    writeFileSync(resolve(outDir, "actual", e.file), shot);
    const story = flatten(PNG.sync.read(shot));
    const base = {
      variant: e.variant,
      storyId: resolveId(e) ?? `${e.story?.title} / ${e.story?.name}`,
      figmaSize: `${figmaPng.width}×${figmaPng.height}`,
      storySize: `${story.width}×${story.height}`,
    };
    if (story.width !== figmaPng.width || story.height !== figmaPng.height) {
      results.push({
        ...base,
        status: "size",
        diffPixels: 0,
        diffPercent: 100,
        shiftPixels: 0,
      });
      continue;
    }
    const diff = new PNG({ width: story.width, height: story.height });
    pixelmatch(figmaPng.data, story.data, diff.data, story.width, story.height, {
      threshold,
      includeAA: false,
      diffColor: DIFF_COLOR,
    });
    const { remaining: n, forgiven } = forgiveHorizontalShift(
      figmaPng.data,
      story.data,
      diff.data,
      story.width,
      story.height,
      shiftRadius,
      shiftSlack,
    );
    writeFileSync(resolve(outDir, "diff", e.file), PNG.sync.write(diff));
    const pct = (n / (story.width * story.height)) * 100;
    results.push({
      ...base,
      status: pct <= maxDiffPercent ? "match" : "diff",
      diffPixels: n,
      diffPercent: Math.round(pct * 1000) / 1000,
      shiftPixels: forgiven,
    });
  }

  const bad = results.filter((r) => r.status !== "match");
  failed += bad.length;
  const md = [
    `# ${component}: Figma vs Storybook`,
    "",
    `${results.length - bad.length}/${results.length} variants match (pixelmatch threshold ${threshold}, anti-aliasing ignored, ${shift ? `horizontal shifts up to ${shift} px forgiven, ` : ""}max ${maxDiffPercent}% differing pixels).`,
    "",
    "| Variant | Result | Differing pixels | Sub-pixel shift (forgiven) | Figma size | Story size |",
    "|---|---|---|---|---|---|",
    ...results.map(
      (r) =>
        `| ${r.variant} | ${{ match: "✅ match", diff: "❌ differs", size: "❌ size differs", missing: "❌ story missing" }[r.status]} | ${r.diffPixels} (${r.diffPercent}%) | ${r.shiftPixels} | ${r.figmaSize} | ${r.storySize} |`,
    ),
    "",
  ].join("\n");
  writeFileSync(resolve(outDir, "report.md"), md);
  writeFileSync(resolve(outDir, "report.json"), JSON.stringify(results, null, 2));
  console.log(
    `${component}: ${results.length - bad.length}/${results.length} match → reports/visual/${component}/report.md`,
  );
}

await browser.close();
process.exit(failed ? 1 : 0);
