// Splits a multi-component extraction ({ out: { Name: data } }) into
// design-data/components/<Name>.json. Usage: tsx scripts/figma/save-components.ts <result.txt>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const src = process.argv[2];
if (!src) throw new Error("Usage: save-components <result.txt>");
const raw = readFileSync(src, "utf8");
let data = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
if (data.result) data = data.result;
const dir = resolve(root, "design-data/components");
mkdirSync(dir, { recursive: true });
for (const [name, value] of Object.entries(data.out as Record<string, unknown>)) {
  writeFileSync(resolve(dir, `${name}.json`), JSON.stringify(value, null, 1) + "\n");
  console.log(`saved design-data/components/${name}.json`);
}
