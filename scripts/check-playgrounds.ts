/**
 * Opens every component's Playground story and sets every option of every control (each
 * dropdown/radio value, both boolean values), failing if any combination shows Storybook's
 * error screen, or if any control isn't a click control (dropdown, radio, slider, colour picker or
 * switch). Storybook must be running. Usage: pnpm check:playgrounds
 */
import { chromium } from "playwright";

const BASE = process.env.STORYBOOK_URL ?? "http://127.0.0.1:6006";
const index = (await (await fetch(`${BASE}/index.json`)).json()) as {
  entries: Record<string, { id: string; name: string; type: string }>;
};
const ids = Object.values(index.entries)
  .filter((e) => e.type === "story" && e.name === "Playground")
  .map((e) => e.id);

const SWEEP = `async (storyId) => {
  const store = window.__STORYBOOK_PREVIEW__.storyStoreValue;
  const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ctx = store.getStoryContext(await store.loadStory({ storyId }));
  const errors = [];
  let checks = 0;
  // Every prop must come from the component's types (react-docgen), never guessed from the
  // story's sample values; a guessed prop shows a text box where a choice belongs.
  for (const [k, a] of Object.entries(ctx.argTypes)) {
    if (!a.control || a.control.disable || a.table?.disable) continue; // deliberately hidden
    if (!a.table?.type?.summary) errors.push(k + ": not read from the component's types (restart Storybook?)");
    const part = '("[^"]*"|\\d+|true|false|boolean)';
    const literal = new RegExp("^" + part + "( \\| " + part + ")+$").test(a.table?.type?.summary ?? "");
    if (literal && !a.options) errors.push(k + ": has fixed values " + a.table.type.summary + " but no dropdown");
    // Everything must be set by clicking: no free-text, number or code-editor boxes.
    const type = a.control && !a.control.disable ? a.control.type : null;
    if (type && !a.options && !["boolean", "range", "color", "select", "radio", "inline-radio", "check", "inline-check"].includes(type))
      errors.push(k + ": is a " + type + " box; give it a dropdown, slider, colour picker or switch");
  }
  for (const [k, a] of Object.entries(ctx.argTypes)) {
    const opts = a.options ?? (a.control?.type === "boolean" ? [true, false] : null);
    if (!opts) continue;
    for (const o of opts) {
      channel.emit("updateStoryArgs", { storyId, updatedArgs: { [k]: o } });
      await wait(40);
      checks++;
      if (document.body.classList.contains("sb-show-errordisplay")) {
        errors.push(k + "=" + String(o) + ": " + (document.querySelector("#error-message")?.textContent ?? ""));
        channel.emit("resetStoryArgs", { storyId });
        await wait(300);
      }
    }
    channel.emit("resetStoryArgs", { storyId });
    await wait(80);
  }
  return { checks, errors };
}`;

const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const id of ids) {
  await page.goto(`${BASE}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle" });
  // Plain JavaScript string: tsx would otherwise inject helpers the page doesn't have.
  const result = (await page.evaluate(`(${SWEEP})(${JSON.stringify(id)})`)) as {
    checks: number;
    errors: string[];
  };
  total += result.checks;
  failures += result.errors.length;
  console.log(`${result.errors.length ? "✗" : "✓"} ${id} (${result.checks} values)`);
  for (const e of result.errors) console.log(`    ${e}`);
}
await browser.close();
console.log(`\n${ids.length} playgrounds, ${total} control values, ${failures} errors`);
process.exit(failures ? 1 : 0);
