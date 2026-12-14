/**
 * Checks what each package would publish, from the tarball `pnpm pack` makes (the same one
 * `changeset publish` uploads). Run after `pnpm build`.
 *
 * - Registry: every package publishes to GitHub Packages, privately. None may go to public npm:
 *   @wizdesign/fonts holds licensed fonts, and the design system isn't public.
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

    if (registry !== GITHUB) {
      problems.push(`${name}: publishes to ${registry ?? "public npm"}; must be ${GITHUB}`);
    }
    if (manifest.publishConfig?.access === "public") {
      problems.push(`${name}: publishConfig.access is "public"; the packages stay private`);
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
      `${name}@${manifest.version}: ${files.length} files, ${(size / 1024).toFixed(1)} KB → ${registry}`,
    );
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}

// Changesets checks what is already published with `pnpm info`, which reads the scope
// registry from .npmrc and ignores publishConfig. The Release workflow must set it, or every
// push to main tries to publish the current versions again.
const release = readFileSync(path.join(root, ".github/workflows/release.yml"), "utf8");
if (!release.includes(`@wizdesign:registry=${GITHUB}`))
  problems.push(
    `release.yml: the Release job must set @wizdesign:registry=${GITHUB} in ~/.npmrc`,
  );

if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("\nEvery package ships only what it should, to the right registry.");
