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
 * screenshotted full page. Pages switch stories in place rather than reloading; a story that
 * differs is rendered again on freshly loaded pages before it counts (see show() and worker()).
 * A story counts as changed when any pixel differs by more than about 1%
 * of the colour range (pixelmatch threshold 0.01; see PIXEL_THRESHOLD) or the page size differs.
 * Stories present in only one build are listed as added or removed; added stories are still
 * rendered in the head build. A story that shows Storybook's error screen in the head build counts
 * as an error, even when the base build shows the same screen (two identical error screens would
 * otherwise pass as unchanged). Stories tagged "skip-visual" (animated or random content) are
 * left out.
 *
 * Output: reports/storybook-diff/results.json, and for each changed story its base and head
 * screenshots plus a diff PNG (no diff when the sizes differ). Exit code 1 when any story changed
 * or was removed, unless --allow-changes is given (CI passes it when a reviewer has approved the
 * changes), and always when a story shows an error. On GitHub Actions the results are also
 * written to the job summary.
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

// Every page asks for the same bundles, so each file is read from disk once.
const files = new Map<string, Buffer>();

/** Serves a build directory at http://<host>/ inside the browser context. */
async function serve(context: BrowserContext, host: string, dir: string) {
  await context.route(`http://${host}/**`, (route) => {
    let path = decodeURIComponent(new URL(route.request().url()).pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = join(dir, path);
    if (!file.startsWith(dir) || !existsSync(file))
      return route.fulfill({ status: 404, body: "" });
    let body = files.get(file);
    if (!body) files.set(file, (body = readFileSync(file)));
    return route.fulfill({
      status: 200,
      body,
      headers: { "content-type": MIME[extname(file)] ?? "application/octet-stream" },
    });
  });
}

// Each page loads Storybook once and then switches stories through Storybook's own channel, as
// the Storybook UI does. Reloading iframe.html for every story spent most of the run parsing the
// same bundles again. A page reloads every RELOAD_EVERY stories, so nothing earlier stories
// leave behind can pile up. Base and head pages see the same stories in the same order.
const RELOAD_EVERY = 200;
const shownSinceLoad = new WeakMap<Page, number>();

// Globals set in the iframe URL, in both of Storybook's notations. a11y.manual turns off the
// accessibility addon's automatic axe run after every story: it costs time and changes nothing
// on screen.
const URL_GLOBALS = "a11y.manual:!true";
const URL_GLOBALS_VALUE = { a11y: { manual: true } };

interface StorybookChannel {
  on(event: string, handler: (payload: unknown) => void): void;
  off(event: string, handler: (payload: unknown) => void): void;
  emit(event: string, payload: unknown): void;
}

interface StorybookPreview {
  storyStoreValue?: {
    userGlobals?: {
      initialGlobals?: Record<string, unknown>;
      update(globals: Record<string, unknown>): void;
    };
  };
}

/**
 * Renders a story in the page: switches in place when it can, otherwise (or when `fresh` is set)
 * loads iframe.html.
 */
async function show(page: Page, host: string, id: string, fresh: boolean) {
  const shown = shownSinceLoad.get(page) ?? 0;
  if (!fresh && shown > 0 && shown < RELOAD_EVERY) {
    const switched = await page.evaluate(
      ({ storyId, urlGlobals }) =>
        new Promise<boolean>((resolve) => {
          const { __STORYBOOK_ADDONS_CHANNEL__: channel, __STORYBOOK_PREVIEW__: preview } =
            window as {
              __STORYBOOK_ADDONS_CHANNEL__?: StorybookChannel;
              __STORYBOOK_PREVIEW__?: StorybookPreview;
            };
          const userGlobals = preview?.storyStoreValue?.userGlobals;
          if (!channel || !userGlobals?.initialGlobals) return resolve(false);
          // Globals outlive a story. The pseudo-states addon keeps a story's hover or focus state
          // in one, and applies it to every later story that doesn't set its own. Start each story
          // from the globals a fresh page load has.
          userGlobals.update({ ...userGlobals.initialGlobals, ...urlGlobals });
          const handlers: [string, (payload: unknown) => void][] = [];
          const finish = (ok: boolean) => {
            clearTimeout(timer);
            for (const [event, handler] of handlers) channel.off(event, handler);
            resolve(ok);
          };
          const timer = setTimeout(() => finish(false), 15_000);
          for (const event of ["storyRendered", "storyErrored", "storyThrewException"]) {
            const handler = (payload: unknown) => {
              if (event === "storyRendered" && payload !== storyId) return;
              finish(true);
            };
            channel.on(event, handler);
            handlers.push([event, handler]);
          }
          channel.emit("setCurrentStory", { storyId, viewMode: "story" });
        }),
      { storyId: id, urlGlobals: URL_GLOBALS_VALUE },
    );
    if (switched) {
      shownSinceLoad.set(page, shown + 1);
      return;
    }
  }
  await page.goto(
    `http://${host}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story&globals=${URL_GLOBALS}`,
    { waitUntil: "load" },
  );
  await page
    .waitForFunction(
      () =>
        (document.querySelector("#storybook-root")?.childElementCount ?? 0) > 0 ||
        document.querySelector(".sb-show-errordisplay"),
      null,
      { timeout: 15_000 },
    )
    .catch(() => {});
  shownSinceLoad.set(page, 1);
}

async function shot(page: Page, host: string, id: string, fresh = false): Promise<Buffer> {
  await show(page, host, id, fresh);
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

/** Compares a base and a head screenshot. Returns nothing when they match. */
function compare(id: string, a: Buffer, b: Buffer): { result: Result; diff?: PNG } | undefined {
  const A = PNG.sync.read(a);
  const B = PNG.sync.read(b);
  if (A.width !== B.width || A.height !== B.height) {
    return {
      result: { id, status: "size", size: `${A.width}×${A.height} → ${B.width}×${B.height}` },
    };
  }
  const diff = new PNG({ width: A.width, height: A.height });
  const n = pixelmatch(A.data, B.data, diff.data, A.width, A.height, {
    threshold: PIXEL_THRESHOLD,
  });
  return n > 0 ? { result: { id, status: "changed", diffPixels: n }, diff } : undefined;
}

/** True when the page shows Storybook's error screen: the story threw while rendering. */
const showsError = (page: Page) =>
  page.evaluate(() => document.querySelector(".sb-show-errordisplay") !== null);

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
// tsx compiles named functions with an __name() helper, and functions passed to page.evaluate
// run in the page, where that helper doesn't exist.
await context.addInitScript({ content: "globalThis.__name = (fn) => fn;" });
await serve(context, "base.local", baseDir);
await serve(context, "head.local", headDir);

const results: Result[] = [];
const errored: string[] = [];
let next = 0;
let nextAdded = 0;
let done = 0;
let rechecked = 0;
async function worker() {
  const basePage = await context.newPage();
  const headPage = await context.newPage();
  while (next < shared.length) {
    const id = shared[next++]!;
    let [a, b] = await Promise.all([
      shot(basePage, "base.local", id),
      shot(headPage, "head.local", id),
    ]);
    let found = compare(id, a, b);
    // A story switched in place occasionally anti-aliases a rounded focus ring a little
    // differently from a freshly loaded one. So every difference is checked again on freshly
    // loaded pages, the way each story used to be rendered, and only what still differs counts.
    if (found) {
      rechecked++;
      [a, b] = await Promise.all([
        shot(basePage, "base.local", id, true),
        shot(headPage, "head.local", id, true),
      ]);
      found = compare(id, a, b);
    }
    if (found) {
      results.push(found.result);
      writeFileSync(join(OUT_DIR, `${id}-base.png`), a);
      writeFileSync(join(OUT_DIR, `${id}-head.png`), b);
      if (found.diff)
        writeFileSync(join(OUT_DIR, `${id}-diff.png`), PNG.sync.write(found.diff));
    }
    if (await showsError(headPage)) errored.push(id);
    if (++done % 100 === 0) console.log(`  ${done}/${shared.length}`);
  }
  // Added stories have nothing to compare against, but one that crashes still fails the check.
  while (nextAdded < added.length) {
    const id = added[nextAdded++]!;
    await shot(headPage, "head.local", id);
    if (await showsError(headPage)) errored.push(id);
  }
}
await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker));
await browser.close();
if (rechecked > results.length) {
  console.log(
    `  ${rechecked - results.length} difference(s) gone on freshly loaded pages; not counted`,
  );
}

results.sort((x, y) => x.id.localeCompare(y.id));
errored.sort();
writeFileSync(
  join(OUT_DIR, "results.json"),
  JSON.stringify(
    { compared: shared.length, changed: results, added, removed, errored },
    null,
    2,
  ),
);

console.log(
  `stories compared: ${shared.length}; changed: ${results.length}; added: ${added.length}; removed: ${removed.length}; errors: ${errored.length}`,
);
for (const r of results.slice(0, 40)) {
  console.log(
    r.status === "size" ? `  size     ${r.id}  ${r.size}` : `  ${r.diffPixels} px  ${r.id}`,
  );
}
if (results.length > 40) console.log(`  … and ${results.length - 40} more`);
for (const id of removed) console.log(`  removed  ${id}`);
for (const id of added) console.log(`  added    ${id}`);
for (const id of errored) console.log(`  error    ${id}`);
if (results.length) console.log(`diff images: ${OUT_DIR}`);

if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = [
    "## Storybook visual comparison",
    "",
    `**${results.length} of ${shared.length} stories changed**; ${added.length} added, ${removed.length} removed, ${errored.length} with errors.`,
  ];
  if (errored.length) {
    lines.push(
      "",
      `**Stories that show Storybook's error screen** fail the check even with approval: ${errored.map((id) => `\`${id}\``).join(", ")}`,
    );
  }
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
  }
  if (added.length) lines.push("", `Added: ${added.map((id) => `\`${id}\``).join(", ")}`);
  if (removed.length) lines.push("", `Removed: ${removed.map((id) => `\`${id}\``).join(", ")}`);
  if ((results.length || removed.length) && allowChanges)
    lines.push("", "These changes and removals are approved for this pull request.");
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
}

// Changed and removed stories need a reviewer's approval; a story that shows an error never passes.
const needsApproval = results.length + removed.length > 0;
if (needsApproval && allowChanges)
  console.log("changes and removals allowed (--allow-changes)");
if (errored.length) console.log("stories with errors fail the check even with --allow-changes");
process.exit(errored.length || (needsApproval && !allowChanges) ? 1 : 0);
