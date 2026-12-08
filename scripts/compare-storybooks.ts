/**
 * Visual regression between two builds of this repo: every story in a base Storybook build vs
 * the same story in a head build, pixel for pixel. Use it to prove a refactor or upgrade
 * changes nothing on screen (Figma fidelity is scripts/visual-diff.ts's job).
 *
 * Inputs: two static Storybook builds (`pnpm build-storybook` output). Build the base from the
 * branch you are comparing against, e.g.
 *   git worktree add ../wizcommerce-ui-base main
 *   (cd ../wizcommerce-ui-base && pnpm install && pnpm build-storybook)
 *   pnpm build-storybook
 *   pnpm compare-stories ../wizcommerce-ui-base/storybook-static storybook-static
 *
 * Both builds are served to Playwright from disk (no server needed). Each story is rendered at
 * 1200 × 900, deviceScaleFactor 1, reduced motion, after fonts load and images decode, and
 * screenshotted full page. A story counts as changed when any pixel differs by more than about 1%
 * of the colour range (pixelmatch threshold 0.01; see PIXEL_THRESHOLD) or the page size differs.
 * Stories present in only one build are listed as added or removed. Stories tagged "skip-visual"
 * (animated or random content) are left out.
 *
 * Output: reports/storybook-diff/results.json, and for each changed story its base and head
 * screenshots plus a diff PNG (no diff when the sizes differ). Exit code 1 when any story changed,
 * unless --allow-changes is given (CI passes it when a reviewer has approved the changes). On
 * GitHub Actions the results are also written to the job summary.
 *
 * Usage: pnpm compare-stories <base-dir> <head-dir> [--filter text] [--concurrency 4]
 *        [--allow-changes]
 */
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, type BrowserContext, type Page } from "playwright";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = resolve(root, "reports/storybook-diff");
// How far apart two pixels' colours may be and still count as the same (pixelmatch's YIQ
// threshold, 0–1). On GitHub's GPU-less runners Chromium sometimes scales a large photo down a
// shade differently between two renders of the same page: up to 2 of 255 per channel, invisible.
// 0.01 ignores differences of that size; anything you could see on screen still counts.
const PIXEL_THRESHOLD = 0.01;

const args = process.argv.slice(2);
const VALUE_OPTIONS = ["--filter", "--concurrency"];
const option = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const positional = args.filter(
  (a, i) => !a.startsWith("--") && !VALUE_OPTIONS.includes(args[i - 1] ?? ""),
);
const [baseArg, headArg] = positional;
if (!baseArg || !headArg) {
  console.error(
    "Usage: pnpm compare-stories <base-dir> <head-dir> [--filter text] [--concurrency 4] [--allow-changes]",
  );
  process.exit(2);
}
const baseDir = resolve(baseArg);
const headDir = resolve(headArg);
const filter = option("--filter");
const concurrency = Number(option("--concurrency") ?? 4);
const allowChanges = args.includes("--allow-changes");

const MIME: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
};

function storyIds(dir: string): string[] {
  const indexFile = join(dir, "index.json");
  if (!existsSync(indexFile)) {
    console.error(`${dir} has no index.json. Is it a Storybook build (pnpm build-storybook)?`);
    process.exit(2);
  }
  const index = JSON.parse(readFileSync(indexFile, "utf8")) as {
    entries: Record<string, { id: string; type: string; tags?: string[] }>;
  };
  return Object.values(index.entries)
    .filter((e) => e.type === "story" && !e.tags?.includes("skip-visual"))
    .filter((e) => !filter || e.id.includes(filter))
    .map((e) => e.id);
}

/** Serves a build directory at http://<host>/ inside the browser context. */
async function serve(context: BrowserContext, host: string, dir: string) {
  await context.route(`http://${host}/**`, (route) => {
    let path = decodeURIComponent(new URL(route.request().url()).pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = join(dir, path);
    if (!file.startsWith(dir) || !existsSync(file))
      return route.fulfill({ status: 404, body: "" });
    return route.fulfill({
      status: 200,
      body: readFileSync(file),
      headers: { "content-type": MIME[extname(file)] ?? "application/octet-stream" },
    });
  });
}

async function shot(page: Page, host: string, id: string): Promise<Buffer> {
  await page.goto(`http://${host}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story`, {
    waitUntil: "load",
  });
  await page
    .waitForFunction(
      () =>
        (document.querySelector("#storybook-root")?.childElementCount ?? 0) > 0 ||
        document.querySelector(".sb-show-errordisplay"),
      null,
      { timeout: 15_000 },
    )
    .catch(() => {});
  const settle = () =>
    page.evaluate(async () => {
      // A font file is only requested once layout needs it, and fonts.ready resolves at once if
      // nothing is loading yet. Force layout first, then wait for fonts, images and two frames.
      document.body.getBoundingClientRect();
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, (img) => img.decode().catch(() => {})));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await document.fonts.ready;
    });
  // Some styling lands after the first paint: the pseudo-states addon applies hover/pressed
  // classes in a timeout after render. Take screenshots until two in a row match, as
  // Playwright's own screenshot assertions do.
  await settle();
  let last = await page.screenshot({ fullPage: true, animations: "disabled" });
  for (let attempt = 0; attempt < 5; attempt++) {
    await page.waitForTimeout(100);
    await settle();
    const current = await page.screenshot({ fullPage: true, animations: "disabled" });
    if (current.equals(last)) return current;
    last = current;
  }
  console.warn(`  ${id} on ${host} never settled; using the last screenshot`);
  return last;
}

interface Result {
  id: string;
  status: "changed" | "size";
  diffPixels?: number;
  size?: string;
}

const baseIds = storyIds(baseDir);
const headIds = storyIds(headDir);
const headSet = new Set(headIds);
const baseSet = new Set(baseIds);
const shared = baseIds.filter((id) => headSet.has(id));
const removed = baseIds.filter((id) => !headSet.has(id));
const added = headIds.filter((id) => !baseSet.has(id));

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1200, height: 900 },
  deviceScaleFactor: 1,
  reducedMotion: "reduce",
});
await serve(context, "base.local", baseDir);
await serve(context, "head.local", headDir);

const results: Result[] = [];
let next = 0;
let done = 0;
async function worker() {
  const basePage = await context.newPage();
  const headPage = await context.newPage();
  while (next < shared.length) {
    const id = shared[next++]!;
    const [a, b] = await Promise.all([
      shot(basePage, "base.local", id),
      shot(headPage, "head.local", id),
    ]);
    const A = PNG.sync.read(a);
    const B = PNG.sync.read(b);
    if (A.width !== B.width || A.height !== B.height) {
      results.push({
        id,
        status: "size",
        size: `${A.width}×${A.height} → ${B.width}×${B.height}`,
      });
      writeFileSync(join(OUT_DIR, `${id}-base.png`), a);
      writeFileSync(join(OUT_DIR, `${id}-head.png`), b);
    } else {
      const diff = new PNG({ width: A.width, height: A.height });
      const n = pixelmatch(A.data, B.data, diff.data, A.width, A.height, {
        threshold: PIXEL_THRESHOLD,
      });
      if (n > 0) {
        results.push({ id, status: "changed", diffPixels: n });
        writeFileSync(join(OUT_DIR, `${id}-base.png`), a);
        writeFileSync(join(OUT_DIR, `${id}-head.png`), b);
        writeFileSync(join(OUT_DIR, `${id}-diff.png`), PNG.sync.write(diff));
      }
    }
    if (++done % 100 === 0) console.log(`  ${done}/${shared.length}`);
  }
}
await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker));
await browser.close();

results.sort((x, y) => x.id.localeCompare(y.id));
writeFileSync(
  join(OUT_DIR, "results.json"),
  JSON.stringify({ compared: shared.length, changed: results, added, removed }, null, 2),
);

console.log(
  `stories compared: ${shared.length}; changed: ${results.length}; added: ${added.length}; removed: ${removed.length}`,
);
for (const r of results.slice(0, 40)) {
  console.log(
    r.status === "size" ? `  size     ${r.id}  ${r.size}` : `  ${r.diffPixels} px  ${r.id}`,
  );
}
if (results.length > 40) console.log(`  … and ${results.length - 40} more`);
for (const id of removed) console.log(`  removed  ${id}`);
for (const id of added) console.log(`  added    ${id}`);
if (results.length) console.log(`diff images: ${OUT_DIR}`);

if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = [
    "## Storybook visual comparison",
    "",
    `**${results.length} of ${shared.length} stories changed**; ${added.length} added, ${removed.length} removed.`,
  ];
  if (results.length) {
    lines.push("", "| Story | Change |", "| --- | --- |");
    for (const r of results.slice(0, 50)) {
      lines.push(
        `| \`${r.id}\` | ${r.status === "size" ? `size ${r.size}` : `${r.diffPixels} px`} |`,
      );
    }
    if (results.length > 50) lines.push(`| … and ${results.length - 50} more | |`);
    lines.push(
      "",
      "Base, head and diff images for each changed story are in this run's **storybook-diff** artifact.",
    );
    if (allowChanges) lines.push("", "These changes are approved for this pull request.");
  }
  if (added.length) lines.push("", `Added: ${added.map((id) => `\`${id}\``).join(", ")}`);
  if (removed.length) lines.push("", `Removed: ${removed.map((id) => `\`${id}\``).join(", ")}`);
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
}

if (results.length && allowChanges) console.log("changes allowed (--allow-changes)");
process.exit(results.length && !allowChanges ? 1 : 0);
