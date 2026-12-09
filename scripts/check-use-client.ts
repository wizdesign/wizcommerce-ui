/**
 * Loads the built library the way a React Server Components bundler does and fails if
 * "use client" is on the wrong files. A dist file that starts with "use client" loads as client
 * references; every other dist file runs with React's server build, which has no context or
 * state hooks.
 *
 * - The theme and icons entries load, and everything they export apart from components and hooks
 *   is real code, so server components can read tokens and call createWizTheme.
 * - The root entry exports the same values.
 * - Each component folder's component is a client reference.
 *
 * Run it after `pnpm build`. Usage: pnpm check:use-client
 */
import { readdirSync, readFileSync } from "node:fs";
import { register } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const dist = path.resolve(import.meta.dirname, "../packages/ui/dist");
const distUrl = `${pathToFileURL(dist).href}/`;

// Module hooks run in their own thread, so they go in as source. A "use client" file becomes one
// stub per export, marked the way React marks client references.
const HOOKS = String.raw`
let dist;
export function initialize(data) {
  dist = data.dist;
}
export async function resolve(specifier, context, next) {
  if (context.parentURL?.startsWith(dist) && specifier === "react") {
    return next(specifier, { ...context, conditions: [...context.conditions, "react-server"] });
  }
  return next(specifier, context);
}
export async function load(url, context, next) {
  const loaded = await next(url, context);
  if (!url.startsWith(dist)) return loaded;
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
register(`data:text/javascript,${encodeURIComponent(HOOKS)}`, { data: { dist: distUrl } });

type Module = Record<string, unknown>;
const load = (entry: string) => import(distUrl + entry) as Promise<Module>;
const isReference = (value: unknown) =>
  typeof value === "function" &&
  (value as { $$typeof?: symbol }).$$typeof === Symbol.for("react.client.reference");
const isComponentOrHook = (name: string) => /^(?:[A-Z]|use[A-Z])/.test(name);

const problems: string[] = [];
const root = await load("index.js");

for (const entry of ["theme", "icons"]) {
  const mod = await load(`${entry}/index.js`);
  for (const [name, value] of Object.entries(mod)) {
    if (isReference(value) && !isComponentOrHook(name)) {
      problems.push(
        `${entry}: ${name} is a client reference, so server components can't use it`,
      );
    }
    if (root[name] !== value) problems.push(`root: ${name} differs from ${entry}'s`);
  }
}

const createWizTheme = root.createWizTheme as (mode: string) => {
  wiz?: { palette?: Record<string, string> };
};
if (!createWizTheme("dark").wiz?.palette?.["text/primary"]) {
  problems.push("createWizTheme didn't return the tokens on the server");
}

for (const folder of readdirSync(dist).filter((name) => name.startsWith("Wiz"))) {
  const mod = await load(`${folder}/index.js`);
  if (!isReference(mod[folder])) {
    problems.push(
      `${folder}: not a client reference. Does its source start with "use client"?`,
    );
  }
  if (root[folder] !== mod[folder])
    problems.push(`root: ${folder} differs from ${folder}/index.js`);
}

const marked = readdirSync(dist, { recursive: true, encoding: "utf8" })
  .filter((file) => /\.c?js$/.test(file))
  .filter((file) => readFileSync(path.join(dist, file), "utf8").startsWith('"use client"'))
  .sort();
console.log(`"use client" is on ${marked.length} files: ${marked.join(", ")}`);

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("Server components can import tokens, createWizTheme and the theme helpers.");
