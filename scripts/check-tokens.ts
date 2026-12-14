/**
 * Checks that @wiz-design/tokens works with nothing else installed: no React, no MUI. That is what
 * React Native and apps without the MUI theme rely on.
 *
 * Copies the files the package publishes (its "files" list) into node_modules of an empty folder,
 * then, from that folder: imports it as ESM, requires it as CommonJS, and reads tokens.json and
 * tokens.css through the package's exports. All four must hold the same tokens.
 *
 * Run it after `pnpm build`. Usage: pnpm check:tokens
 */
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const pkgDir = path.resolve(import.meta.dirname, "../packages/tokens");
const pkg = JSON.parse(readFileSync(path.join(pkgDir, "package.json"), "utf8")) as {
  files: string[];
};

const CHECK = String.raw`
import * as tokens from "@wiz-design/tokens";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const cjs = require("@wiz-design/tokens");
const json = JSON.parse(readFileSync(require.resolve("@wiz-design/tokens/tokens.json"), "utf8"));
const css = readFileSync(require.resolve("@wiz-design/tokens/tokens.css"), "utf8");

const problems = [];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
if (!/^#[0-9a-f]{6}/.test(tokens.palette?.light?.["primary/main"] ?? ""))
  problems.push("palette.light['primary/main'] isn't a colour");
for (const key of ["palette", "spacing", "baseSpacing", "radius", "typeScale", "textStyles", "motion", "cssVariables"]) {
  if (!same(cjs[key], tokens[key])) problems.push("CommonJS " + key + " differs from ESM");
  if (!same(json[key], tokens[key])) problems.push("tokens.json " + key + " differs from ESM");
}
const names = Object.values(tokens.cssVariables);
const missing = names.filter((name) => !css.includes("  " + name + ": "));
if (missing.length) problems.push("tokens.css lacks " + missing.join(", "));
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(
  "@wiz-design/tokens loads with nothing else installed: ESM, CommonJS, tokens.json and " +
    "tokens.css agree (" + names.length + " CSS variables).",
);
`;

const app = mkdtempSync(path.join(tmpdir(), "wizdesign-tokens-"));
try {
  const target = path.join(app, "node_modules/@wiz-design/tokens");
  mkdirSync(target, { recursive: true });
  cpSync(path.join(pkgDir, "package.json"), path.join(target, "package.json"));
  for (const file of pkg.files)
    cpSync(path.join(pkgDir, file), path.join(target, file), { recursive: true });
  writeFileSync(path.join(app, "package.json"), '{ "private": true, "type": "module" }\n');
  execFileSync(process.execPath, ["--input-type=module", "-e", CHECK], {
    cwd: app,
    stdio: "inherit",
  });
} finally {
  rmSync(app, { recursive: true, force: true });
}
