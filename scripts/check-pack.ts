/**
 * Checks what each package would publish, from the tarball `pnpm pack` makes (the same one
 * `changeset publish` uploads). Run after `pnpm build`.
 *
 * - Registry: @wizdesign/fonts holds licensed fonts, so it may only go to GitHub Packages, never
 *   to public npm. Every other package goes to public npm.
 * - Contents: no stories, tests, Code Connect files or sources; every file that `exports`
 *   points at is in the tarball.
 * - Dependencies: no `workspace:` ranges left in the published package.json.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const GITHUB = "https://npm.pkg.github.com";
const PRIVATE = new Set(["@wizdesign/fonts"]);
const FORBIDDEN = [
  /\.stories\.[jt]sx?$/,
  /\.test\.[jt]sx?$/,
  /\.figma\.[jt]sx?$/,
  /(^|\/)src\//,
];

interface Manifest {
  name: string;
  version: string;
  private?: boolean;
  publishConfig?: { registry?: string; access?: string };
  exports?: unknown;
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
}

const problems: string[] = [];
const out = mkdtempSync(path.join(tmpdir(), "wiz-pack-"));

/** Every file path an `exports` map points at, without conditions that only the repo uses. */
function exportTargets(value: unknown, condition?: string): string[] {
  if (condition?.endsWith("/source")) return [];
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, v]) => exportTargets(v, key));
  }
  return [];
}

function matches(pattern: string, files: string[]): boolean {
  const file = pattern.replace(/^\.\//, "");
  if (!file.includes("*")) return files.includes(file);
  const [before, after] = file.split("*") as [string, string];
  return files.some((f) => f.startsWith(before) && f.endsWith(after));
}

try {
  for (const dir of readdirSync(path.join(root, "packages"))) {
    const cwd = path.join(root, "packages", dir);
    const manifest = JSON.parse(
      readFileSync(path.join(cwd, "package.json"), "utf8"),
    ) as Manifest;
    if (manifest.private) continue;
    const { name } = manifest;
    const registry = manifest.publishConfig?.registry;

    if (PRIVATE.has(name)) {
      if (registry !== GITHUB)
        problems.push(`${name}: must publish to ${GITHUB}, not public npm`);
      if (manifest.publishConfig?.access === "public") {
        problems.push(
          `${name}: holds licensed fonts, so publishConfig.access can't be "public"`,
        );
      }
    } else {
      if (registry) problems.push(`${name}: publishes to ${registry}; expected public npm`);
      if (manifest.publishConfig?.access !== "public") {
        problems.push(
          `${name}: needs publishConfig.access "public" (scoped packages default to private)`,
        );
      }
    }

    const dest = path.join(out, dir);
    execFileSync("pnpm", ["pack", "--pack-destination", dest], { cwd, stdio: "pipe" });
    const tarball = path.join(dest, readdirSync(dest)[0]!);
    const files = execFileSync("tar", ["-tzf", tarball], { encoding: "utf8" })
      .split("\n")
      .filter(Boolean)
      .map((f) => f.replace(/^package\//, ""));

    for (const file of files) {
      if (FORBIDDEN.some((re) => re.test(file))) problems.push(`${name}: ships ${file}`);
    }
    for (const target of exportTargets(manifest.exports)) {
      if (!matches(target, files))
        problems.push(`${name}: exports ${target}, which isn't in the tarball`);
    }

    const packed = JSON.parse(
      execFileSync("tar", ["-xzOf", tarball, "package/package.json"], { encoding: "utf8" }),
    ) as Manifest;
    for (const field of ["dependencies", "peerDependencies", "optionalDependencies"] as const) {
      for (const [dep, range] of Object.entries(packed[field] ?? {})) {
        if (range.startsWith("workspace:"))
          problems.push(`${name}: ${field}.${dep} is ${range}`);
      }
    }

    const size = readFileSync(tarball).length;
    console.log(
      `${name}@${manifest.version}: ${files.length} files, ${(size / 1024).toFixed(1)} KB → ${registry ?? "npm (public)"}`,
    );
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("\nEvery package ships only what it should, to the right registry.");
