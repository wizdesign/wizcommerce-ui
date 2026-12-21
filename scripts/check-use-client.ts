/**
 * Loads the built library the way a React Server Components bundler does and fails if
 * "use client" is on the wrong files. A dist file that starts with "use client" loads as client
 * references; every other dist file runs with React's server build, which has no context or
 * state hooks.
 *
 * - @wizdesign/tokens and @wizdesign/icons have no client references at all: server components
 *   can read tokens and render icons.
 * - @wizdesign/ui's theme entry exports real code apart from components and hooks, so server
 *   components can call createWizTheme and the style helpers.
 * - @wizdesign/ui's root entry exports the same values as the theme, tokens and icons.
 * - Each component folder's component is a client reference.
 *
 * Run it after `pnpm build`. Usage: pnpm check:use-client
 */
import { readdirSync, readFileSync } from "node:fs";
import { register } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const packages = path.resolve(import.meta.dirname, "../packages");
const distOf = (name: string) => path.join(packages, name, "dist");
const urlOf = (dir: string) => `${pathToFileURL(dir).href}/`;
const dist = distOf("ui");
const distUrl = urlOf(dist);
const dists = ["ui", "icons", "tokens"].map((name) => urlOf(distOf(name)));

// Module hooks run in their own thread, so they go in as source. A "use client" file becomes one
// stub per export, marked the way React marks client references.
const HOOKS = String.raw`
let dists;
const inDist = (url) => dists.some((dist) => url?.startsWith(dist));
export function initialize(data) {
  dists = data.dists;
}
export async function resolve(specifier, context, next) {
  if (inDist(context.parentURL) && specifier === "react") {
    return next(specifier, { ...context, conditions: [...context.conditions, "react-server"] });
  }
  return next(specifier, context);
}
export async function load(url, context, next) {
  const loaded = await next(url, context);
  if (!inDist(url)) return loaded;
  const code = new TextDecoder().decode(loaded.source);
  if (!code.startsWith('"use client"')) return loaded;
  const exported = code.match(/^export \{([^}]*)\};$/m)?.[1] ?? "";
  const names = exported.split(",").map((part) => part.trim().split(/\s+as\s+/).pop()).filter(Boolean);
  const source = names
    .map((name, i) =>
      "const ref" + i + " = Object.defineProperties(() => {}, {" +
      " $$typeof: { value: Symbol.for('react.client.reference') }," +
      " $$id: { value: " + JSON.stringify(url + "#" + name) + " } });\n" +
      "export { ref" + i + " as " + name + " };",
    )
    .join("\n");
  return { format: "module", source, shortCircuit: true };
}`;
register(`data:text/javascript,${encodeURIComponent(HOOKS)}`, { data: { dists } });

type Module = Record<string, unknown>;
const load = (entry: string, base = distUrl) => import(base + entry) as Promise<Module>;
const isReference = (value: unknown) =>
  typeof value === "function" &&
  (value as { $$typeof?: symbol }).$$typeof === Symbol.for("react.client.reference");
const isComponentOrHook = (name: string) => /^(?:[A-Z]|use[A-Z])/.test(name);

const problems: string[] = [];
const root = await load("index.js");

for (const name of ["tokens", "icons"]) {
  const mod = await load("index.js", urlOf(distOf(name)));
  for (const [exported, value] of Object.entries(mod)) {
    if (isReference(value)) {
      problems.push(`@wizdesign/${name}: ${exported} is a client reference`);
    }
    if (root[exported] !== value)
      problems.push(`root: ${exported} differs from @wizdesign/${name}'s`);
  }
}

const theme = await load("theme/index.js");
for (const [name, value] of Object.entries(theme)) {
  if (isReference(value) && !isComponentOrHook(name)) {
    problems.push(`theme: ${name} is a client reference, so server components can't use it`);
  }
  if (root[name] !== value) problems.push(`root: ${name} differs from theme's`);
}

const createWizTheme = root.createWizTheme as (mode: string) => {
  wiz?: { palette?: Record<string, string> };
};
if (!createWizTheme("dark").wiz?.palette?.["text/primary"]) {
  problems.push("createWizTheme didn't return the tokens on the server");
}

// Component folders only: shared declaration chunks (e.g. WizDropdownMenu.types-<hash>.d.ts)
// also start with "Wiz" when one component's types import another's.
const folders = readdirSync(dist, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name.startsWith("Wiz"))
  .map((entry) => entry.name);
for (const folder of folders) {
  const mod = await load(`${folder}/index.js`);
  if (!isReference(mod[folder])) {
    problems.push(
      `${folder}: not a client reference. Does its source start with "use client"?`,
    );
  }
  if (root[folder] !== mod[folder])
    problems.push(`root: ${folder} differs from ${folder}/index.js`);
}

const markedIn = (dir: string) =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.c?js$/.test(file))
    .filter((file) => readFileSync(path.join(dir, file), "utf8").startsWith('"use client"'))
    .sort();
const marked = markedIn(dist);
console.log(`"use client" is on ${marked.length} @wizdesign/ui files: ${marked.join(", ")}`);
for (const name of ["tokens", "icons"]) {
  const files = markedIn(distOf(name));
  if (files.length) problems.push(`@wizdesign/${name}: "use client" on ${files.join(", ")}`);
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  "Server components can import tokens, icons, createWizTheme and the theme helpers.",
);
