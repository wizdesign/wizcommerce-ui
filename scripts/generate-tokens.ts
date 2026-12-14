/**
 * Generates @wizdesign/tokens from the Figma variable snapshot:
 *
 *   - packages/tokens/src/tokens.ts: the values the theme and components use.
 *   - packages/tokens/tokens.css: the same values as --wc-* CSS variables, named after Figma's
 *     code syntax, for apps that don't use the MUI theme.
 *   - packages/tokens/tokens.json: the same values as JSON, for other platforms and tools.
 *
 *   1. Refresh the snapshot: run scripts/figma/extract-variables.js in Figma (read-only), then
 *      `tsx scripts/figma/save-result.ts <result.txt> design-data/figma-variables.json`.
 *   2. `pnpm tokens`
 *
 * Never edit these files by hand. This script never invents, renames or changes a token: it only
 * resolves aliases to final values and reshapes them for the theme. It fails loudly when the
 * snapshot is missing something the theme relies on.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SNAPSHOT = resolve(root, "design-data/figma-variables.json");
const PKG = resolve(root, "packages/tokens");
const OUT_TS = resolve(PKG, "src/tokens.ts");
const OUT_CSS = resolve(PKG, "tokens.css");
const OUT_JSON = resolve(PKG, "tokens.json");

type Alias = { alias: string; opacity?: number };
type Raw = string | number | boolean | Alias;
interface Variable {
  id: string;
  name: string;
  type: "COLOR" | "FLOAT" | "STRING" | "BOOLEAN";
  description?: string;
  /** Figma's code syntax. WEB is the CSS variable designers see in Dev Mode. */
  codeSyntax?: { WEB?: string };
  values: Record<string, Raw>;
}
interface Collection {
  name: string;
  modes: string[];
  variables: Variable[];
}
interface TextStyle {
  id: string;
  name: string;
  fontName: { family: string; style: string };
  fontSize: number;
  lineHeight: { unit: string; value?: number };
  letterSpacing: { unit: string; value: number };
  textCase: string;
  textDecoration: string;
  bound: Record<string, string>;
}
interface EffectStyle {
  id: string;
  name: string;
  description?: string;
  effects: {
    type: string;
    color: string | null;
    offset?: { x: number; y: number };
    radius: number;
    spread?: number;
    visible: boolean;
  }[];
}
interface Snapshot {
  extractedAt: string;
  fileKey: string;
  collections: Collection[];
  textStyles: TextStyle[];
  effectStyles: EffectStyle[];
}

const snap = JSON.parse(readFileSync(SNAPSHOT, "utf8")) as Snapshot;
const warnings: string[] = [];

// ---------------------------------------------------------------------------------------------
// Alias resolution across collections
// ---------------------------------------------------------------------------------------------
const varIndex = new Map<string, { v: Variable; c: Collection }>();
for (const c of snap.collections) for (const v of c.variables) varIndex.set(v.name, { v, c });

const isAlias = (x: Raw): x is Alias => typeof x === "object" && x !== null && "alias" in x;

function withAlpha(hex: string, opacity: number): string {
  const base = hex.slice(0, 7);
  const a = Math.round((opacity / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  return base + a;
}

function resolveValue(name: string, mode: string, depth = 0): string | number | boolean {
  if (depth > 10) throw new Error(`Alias loop at ${name}`);
  const hit = varIndex.get(name);
  if (!hit) throw new Error(`Unknown variable ${name}`);
  const { v, c } = hit;
  const m = c.modes.length === 1 ? c.modes[0]! : mode;
  const raw = v.values[m];
  if (raw === undefined) throw new Error(`${name} has no value for mode ${m}`);
  if (isAlias(raw)) {
    const resolved = resolveValue(raw.alias, mode, depth + 1);
    if (raw.opacity !== undefined && typeof resolved === "string")
      return withAlpha(resolved, raw.opacity);
    return resolved;
  }
  return raw;
}

const collection = (name: string): Collection => {
  const c = snap.collections.find((x) => x.name === name);
  if (!c) throw new Error(`Collection "${name}" missing from snapshot`);
  return c;
};

const live = (c: Collection) => c.variables.filter((v) => !v.name.startsWith("deprecated/"));

// ---------------------------------------------------------------------------------------------
// Semantic colours (Light / Dark (beta))
// ---------------------------------------------------------------------------------------------
const semantic = collection("Semantic");
const modeKey: Record<string, "light" | "dark"> = { Light: "light", "Dark (beta)": "dark" };
const palette: Record<"light" | "dark", Record<string, string>> = { light: {}, dark: {} };
const paletteAliases: Record<string, Record<"light" | "dark", string>> = {};
for (const v of live(semantic)) {
  if (!v.name.startsWith("palette/")) {
    warnings.push(`Semantic variable outside palette/: ${v.name}`);
    continue;
  }
  const key = v.name.slice("palette/".length);
  paletteAliases[key] = { light: "", dark: "" };
  for (const mode of semantic.modes) {
    const k = modeKey[mode];
    if (!k) throw new Error(`Unexpected Semantic mode ${mode}`);
    palette[k][key] = String(resolveValue(v.name, mode));
    const raw = v.values[mode];
    paletteAliases[key]![k] =
      raw && isAlias(raw)
        ? raw.alias + (raw.opacity !== undefined ? ` @${raw.opacity}%` : "")
        : String(raw);
  }
}

// ---------------------------------------------------------------------------------------------
// Layout (Desktop / Tablet / Mobile): spacing/component, spacing/layout, spacing/page, radius, grid
// ---------------------------------------------------------------------------------------------
const layoutC = collection("Layout");
const densityKey: Record<string, "desktop" | "tablet" | "mobile"> = {
  Desktop: "desktop",
  Tablet: "tablet",
  Mobile: "mobile",
};
type D = "desktop" | "tablet" | "mobile";
const emptyD = <T>(): Record<D, Record<string, T>> => ({ desktop: {}, tablet: {}, mobile: {} });
const spacing = emptyD<number>();
const radiusByD = emptyD<number>();
const grid = emptyD<number>();
const baseSpacing = emptyD<number>();
for (const v of live(layoutC)) {
  for (const mode of layoutC.modes) {
    const d = densityKey[mode];
    if (!d) throw new Error(`Unexpected Layout mode ${mode}`);
    const val = Number(resolveValue(v.name, mode));
    if (/^spacing\/(component|layout|page)\//.test(v.name)) spacing[d][v.name.slice(8)] = val;
    else if (v.name.startsWith("shape/radius/")) radiusByD[d][v.name.slice(13)] = val;
    else if (v.name.startsWith("grid/")) grid[d][v.name.slice(5)] = val;
    // spacing/0…10 is the raw scale. Components never use it directly (brief §5): they use the
    // component/layout/page aliases above. It is emitted only for MUI's theme.spacing(n), so
    // `sx={{ p: 4 }}` in an app means Figma's spacing/4.
    else if (/^spacing\/\d+$/.test(v.name)) baseSpacing[d][v.name.slice(8)] = val;
  }
}
const scale = (d: D) =>
  Object.entries(baseSpacing[d])
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([step, px], i) => {
      if (Number(step) !== i)
        throw new Error(`spacing/${i} is missing from the Layout collection`);
      return px;
    });
const baseScale = {
  desktop: scale("desktop"),
  tablet: scale("tablet"),
  mobile: scale("mobile"),
};
if (baseScale.desktop.length === 0)
  throw new Error("spacing/0…10 is missing from the snapshot");
for (const k of Object.keys(radiusByD.desktop)) {
  if (
    radiusByD.desktop[k] !== radiusByD.mobile[k] ||
    radiusByD.desktop[k] !== radiusByD.tablet[k]
  )
    warnings.push(
      `shape/radius/${k} differs between densities; corner() uses the density value`,
    );
}

// ---------------------------------------------------------------------------------------------
// Typography (Desktop / Mobile / Tablet)
// ---------------------------------------------------------------------------------------------
const typoC = collection("Typography");
const typeScale = emptyD<number>();
const fontFamily: Record<string, string> = {};
const fontWeightName: Record<string, string> = {};
for (const v of live(typoC)) {
  for (const mode of typoC.modes) {
    const d = densityKey[mode];
    if (!d) throw new Error(`Unexpected Typography mode ${mode}`);
    const val = resolveValue(v.name, mode);
    const key = v.name.slice("typography/".length);
    if (key.startsWith("family/")) fontFamily[key.slice(7)] = String(val);
    else if (key.startsWith("weight/")) fontWeightName[key.slice(7)] = String(val);
    else typeScale[d][key] = Number(val);
  }
}

const WEIGHT: Record<string, number> = {
  Light: 300,
  Book: 350,
  Regular: 400,
  Medium: 500,
  Semibold: 600,
  "Semi Bold": 600,
  SemiBold: 600,
  Bold: 700,
};
const FALLBACK: Record<string, string> = {
  "Recife Text": '"Recife Text", Georgia, "Times New Roman", serif',
  "General Sans": '"General Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
  "JetBrains Mono": '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
};

const familyByName = Object.fromEntries(Object.entries(fontFamily).map(([k, v]) => [v, k]));
const textStyles: Record<
  string,
  {
    figmaId: string;
    family: string;
    fontWeight: number;
    size: string;
    leading: string;
    tracking: string;
    textTransform: "none" | "uppercase" | "lowercase" | "capitalize";
  }
> = {};
const seen = new Map<string, number>();
for (const s of snap.textStyles) {
  // Deprecated styles stay in Figma for old files but never become Typography variants.
  if (s.name.startsWith("Deprecated/")) continue;
  const n = (seen.get(s.name) ?? 0) + 1;
  seen.set(s.name, n);
  const key = n === 1 ? s.name : `${s.name} (${n})`;
  if (n > 1)
    warnings.push(
      `Figma has more than one text style called "${s.name}"; the later one is "${key}" in code`,
    );
  const strip = (x: string | undefined, what: string) => {
    if (!x) throw new Error(`${s.name}: ${what} is not bound to a variable`);
    return x.replace(/^typography\/(size|leading|tracking)\//, "");
  };
  const weight = WEIGHT[s.fontName.style];
  if (weight === undefined)
    throw new Error(`${s.name}: unknown font style ${s.fontName.style}`);
  const boundWeight = s.bound.fontStyle
    ? fontWeightName[s.bound.fontStyle.replace("typography/weight/", "")]
    : undefined;
  if (boundWeight && WEIGHT[boundWeight] !== weight)
    warnings.push(
      `${s.name}: renders ${s.fontName.style} but its weight variable says ${boundWeight} (code follows what Figma renders)`,
    );
  const fam =
    s.bound.fontFamily?.replace("typography/family/", "") ?? familyByName[s.fontName.family];
  if (!fam)
    throw new Error(`${s.name}: font ${s.fontName.family} is not a typography/family variable`);
  textStyles[key] = {
    figmaId: s.id,
    family: fam,
    fontWeight: weight,
    size: strip(s.bound.fontSize, "size"),
    leading: strip(s.bound.lineHeight, "line height"),
    tracking: strip(s.bound.letterSpacing, "letter spacing"),
    textTransform:
      s.textCase === "UPPER"
        ? "uppercase"
        : s.textCase === "LOWER"
          ? "lowercase"
          : s.textCase === "TITLE"
            ? "capitalize"
            : "none",
  };
}

// ---------------------------------------------------------------------------------------------
// Effects (elevation) and motion
// ---------------------------------------------------------------------------------------------
const rgba = (hex: string) => {
  const n = (i: number) => parseInt(hex.slice(i, i + 2), 16);
  const a = hex.length > 7 ? Math.round((n(7) / 255) * 1000) / 1000 : 1;
  return `rgba(${n(1)}, ${n(3)}, ${n(5)}, ${a})`;
};
const elevation: Record<string, { figmaId: string; css: string }> = {};
for (const s of snap.effectStyles) {
  const parts = s.effects
    .filter((e) => e.visible)
    .map((e) => {
      if (e.type !== "DROP_SHADOW" && e.type !== "INNER_SHADOW")
        throw new Error(`${s.name}: effect ${e.type} not supported`);
      const inset = e.type === "INNER_SHADOW" ? "inset " : "";
      return `${inset}${e.offset?.x ?? 0}px ${e.offset?.y ?? 0}px ${e.radius}px ${e.spread ?? 0}px ${rgba(e.color ?? "#000000")}`;
    });
  elevation[s.name.replace(/^elevation\//, "")] = { figmaId: s.id, css: parts.join(", ") };
}

const motionC = collection("Motion");
const motion: Record<"duration" | "easing" | "delay", Record<string, string>> = {
  duration: {},
  easing: {},
  delay: {},
};
for (const v of live(motionC)) {
  const [group, key] = v.name.split("/") as [keyof typeof motion, string];
  if (!(group in motion)) throw new Error(`Unexpected motion token ${v.name}`);
  motion[group][key] = String(resolveValue(v.name, motionC.modes[0]!));
}

// ---------------------------------------------------------------------------------------------
// Sanity checks the theme depends on
// ---------------------------------------------------------------------------------------------
for (const k of Object.keys(palette.light))
  if (!(k in palette.dark)) throw new Error(`palette/${k} missing in Dark (beta)`);
for (const needed of ["border/focus", "focus/ring", "background/surface", "text/primary"])
  if (!(needed in palette.light)) throw new Error(`palette/${needed} missing`);

const familyCss = Object.fromEntries(
  Object.entries(fontFamily).map(([k, v]) => [k, FALLBACK[v] ?? `"${v}", sans-serif`]),
);
const fontWeight = Object.fromEntries(
  Object.entries(fontWeightName).map(([k, style]) => {
    const n = WEIGHT[style];
    if (n === undefined) throw new Error(`typography/weight/${k}: unknown font style ${style}`);
    return [k, n];
  }),
);

// ---------------------------------------------------------------------------------------------
// CSS variables, named after Figma's code syntax
// ---------------------------------------------------------------------------------------------
const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const TYPE_PREFIX: Record<string, string> = {
  family: "font-family",
  weight: "font-weight",
  size: "font-size",
  leading: "line-height",
  tracking: "letter-spacing",
};
/** The name the --wc-* convention gives a token. Used where Figma has no code syntax. */
function conventionName(figmaName: string): string {
  const parts = figmaName.split("/").map(kebab);
  const [head, ...rest] = parts;
  const name = (...p: string[]) => `--wc-${p.join("-")}`;
  if (head === "palette") return name("color", ...rest);
  if (head === "spacing") return name("space", ...rest);
  if (head === "shape" && rest[0] === "radius") return name("radius", ...rest.slice(1));
  if (head === "grid") return name("grid", ...rest);
  if (head === "typography" && rest[0]! in TYPE_PREFIX)
    return name(TYPE_PREFIX[rest[0]!]!, ...rest.slice(1));
  if (head === "duration" || head === "easing" || head === "delay")
    return name("motion", ...parts);
  if (head === "elevation") return name("elevation", ...rest);
  throw new Error(`No CSS variable convention for ${figmaName}`);
}

const figmaCssName = new Map<string, string>();
for (const c of snap.collections)
  for (const v of c.variables) {
    const web = v.codeSyntax?.WEB?.trim();
    if (!web) continue;
    const m = /^var\((--[a-zA-Z0-9-]+)\)$/.exec(web) ?? /^(--[a-zA-Z0-9-]+)$/.exec(web);
    if (m) figmaCssName.set(v.name, m[1]!);
    else warnings.push(`${v.name}: code syntax "${web}" isn't a CSS variable, so it's ignored`);
  }

// Every token that becomes a CSS variable, by Figma name: its value by colour mode, by density, or
// one value for all.
type CssValue = string | number;
const byMode: Record<string, Record<"light" | "dark", CssValue>> = {};
const byDensity: Record<string, Record<D, CssValue>> = {};
const constant: Record<string, CssValue> = {};
const pxBy = (values: Record<D, Record<string, number>>, key: string, unit = "px") =>
  ({
    desktop: `${values.desktop[key]}${unit}`,
    tablet: `${values.tablet[key]}${unit}`,
    mobile: `${values.mobile[key]}${unit}`,
  }) as Record<D, CssValue>;
for (const k of Object.keys(palette.light))
  byMode[`palette/${k}`] = { light: palette.light[k]!, dark: palette.dark[k]! };
baseScale.desktop.forEach((_, i) => {
  byDensity[`spacing/${i}`] = {
    desktop: `${baseScale.desktop[i]}px`,
    tablet: `${baseScale.tablet[i]}px`,
    mobile: `${baseScale.mobile[i]}px`,
  };
});
for (const k of Object.keys(spacing.desktop)) byDensity[`spacing/${k}`] = pxBy(spacing, k);
for (const k of Object.keys(radiusByD.desktop))
  byDensity[`shape/radius/${k}`] = pxBy(radiusByD, k);
for (const k of Object.keys(grid.desktop))
  byDensity[`grid/${k}`] = pxBy(grid, k, k === "columns" ? "" : "px");
for (const k of Object.keys(typeScale.desktop))
  byDensity[`typography/${k}`] = pxBy(typeScale, k);
for (const [k, v] of Object.entries(familyCss)) constant[`typography/family/${k}`] = v;
for (const [k, v] of Object.entries(fontWeight)) constant[`typography/weight/${k}`] = v;
for (const [group, values] of Object.entries(motion))
  for (const [k, v] of Object.entries(values)) constant[`${group}/${k}`] = v;
for (const [k, v] of Object.entries(elevation)) constant[`elevation/${k}`] = v.css;

// Figma's name wins, so code matches what Dev Mode shows. Where two tokens claim the same name,
// the one whose name follows the convention keeps it and the other falls back to the convention.
const tokenNames = [
  ...Object.keys(byMode),
  ...Object.keys(byDensity),
  ...Object.keys(constant),
];
const proposed = new Map(tokenNames.map((n) => [n, figmaCssName.get(n) ?? conventionName(n)]));
const claims = new Map<string, string[]>();
for (const [n, css] of proposed) claims.set(css, [...(claims.get(css) ?? []), n]);
const cssVariables: Record<string, string> = {};
for (const n of tokenNames) {
  const convention = conventionName(n);
  const figma = figmaCssName.get(n);
  let css = proposed.get(n)!;
  if (claims.get(css)!.length > 1 && css !== convention) {
    const others = claims.get(css)!.filter((o) => o !== n);
    warnings.push(
      `${n}: Figma's code syntax ${css} is also ${others.join(", ")}'s, so code uses ${convention}`,
    );
    css = convention;
  } else if (figma && figma !== convention) {
    warnings.push(
      `${n}: Figma's code syntax is ${figma}, not ${convention}; code follows Figma`,
    );
  } else if (!figma && !n.startsWith("elevation/")) {
    warnings.push(`${n} has no code syntax in Figma; its CSS variable is ${convention}`);
  }
  cssVariables[n] = css;
}
const dupes = Object.entries(
  Object.values(cssVariables).reduce<Record<string, number>>(
    (acc, css) => ({ ...acc, [css]: (acc[css] ?? 0) + 1 }),
    {},
  ),
).filter(([, count]) => count > 1);
if (dupes.length)
  throw new Error(`CSS variables used twice: ${dupes.map(([c]) => c).join(", ")}`);

// ---------------------------------------------------------------------------------------------
// Emit
// ---------------------------------------------------------------------------------------------
const j = (x: unknown) => JSON.stringify(x, null, 2);
const union = (keys: string[]) => keys.map((k) => JSON.stringify(k)).join(" | ");

const out = `/* eslint-disable */
// AUTO-GENERATED by scripts/generate-tokens.ts — do not edit by hand.
// Source: Figma file ${snap.fileKey}, variables read ${snap.extractedAt}.

export const figmaSource = ${j({ fileKey: snap.fileKey, extractedAt: snap.extractedAt })} as const;

export type ColorMode = "light" | "dark";
export type Density = "desktop" | "tablet" | "mobile";

/** Semantic colours (Figma collection "Semantic", modes Light / Dark (beta)), aliases resolved. */
export const palette = ${j(palette)} as const;
export type PaletteToken = ${union(Object.keys(palette.light))};

/** Which Figma variable each semantic colour points at, for traceability. */
export const paletteAliases = ${j(paletteAliases)} as const;

/** spacing/component/*, spacing/layout/*, spacing/page/* (Figma collection "Layout"). */
export const spacing = ${j(spacing)} as const;
export type SpaceToken = ${union(Object.keys(spacing.desktop))};

/**
 * spacing/0…10 by density, indexed by step: baseSpacing.desktop[7] is spacing/7. For apps, through
 * wizSpace(n) and theme.wiz.baseSpacing; components use \`spacing\` above.
 */
export const baseSpacing = ${j(baseScale)} as const;

/** shape/radius/* (Figma collection "Layout"). */
export const radius = ${j(radiusByD)} as const;
export type RadiusToken = ${union(Object.keys(radiusByD.desktop))};

/** grid/* (Figma collection "Layout"). */
export const grid = ${j(grid)} as const;

/** typography/size, leading, tracking (Figma collection "Typography"). */
export const typeScale = ${j(typeScale)} as const;

/** typography/family/* with web fallbacks. */
export const fontFamily = ${j(familyCss)} as const;

/** Figma text styles. size / leading / tracking name entries in typeScale for the density. */
export const textStyles = ${j(textStyles)} as const;
export type TextStyleName = keyof typeof textStyles;

/** Figma effect styles elevation/*. */
export const elevation = ${j(elevation)} as const;
export type ElevationToken = ${union(Object.keys(elevation))};

/** Figma collection "Motion". */
export const motion = ${j(motion)} as const;
export type DurationToken = ${union(Object.keys(motion.duration))};
export type EasingToken = ${union(Object.keys(motion.easing))};
export type DelayToken = ${union(Object.keys(motion.delay))};

/** The CSS variable in tokens.css for each token, by Figma name. Named after Figma's code syntax. */
export const cssVariables = ${j(cssVariables)} as const;
`;

const block = (selector: string, entries: [string, CssValue][]) =>
  `${selector} {\n${entries.map(([n, v]) => `  ${cssVariables[n]}: ${v};`).join("\n")}\n}\n`;
const css = `/* AUTO-GENERATED by scripts/generate-tokens.ts — do not edit by hand.
 * Source: Figma file ${snap.fileKey}, variables read ${snap.extractedAt}.
 *
 * Light mode and desktop density are the defaults. To switch part of a page, set
 * data-wc-color-mode="dark" (Figma's dark mode is in beta) or data-wc-density="tablet" or
 * "mobile" on an element: everything inside it follows.
 */

${block(
  ':root,\n[data-wc-color-mode="light"]',
  Object.entries(byMode).map(([n, v]) => [n, v.light]),
)}
${block(
  '[data-wc-color-mode="dark"]',
  Object.entries(byMode).map(([n, v]) => [n, v.dark]),
)}
${(["desktop", "tablet", "mobile"] as const)
  .map((d) =>
    block(
      d === "desktop" ? `:root,\n[data-wc-density="desktop"]` : `[data-wc-density="${d}"]`,
      Object.entries(byDensity).map(([n, v]) => [n, v[d]]),
    ),
  )
  .join("\n")}
${block(":root", Object.entries(constant))}`;

const json = {
  figmaSource: { fileKey: snap.fileKey, extractedAt: snap.extractedAt },
  palette,
  paletteAliases,
  spacing,
  baseSpacing: baseScale,
  radius: radiusByD,
  grid,
  typeScale,
  fontFamily: familyCss,
  textStyles,
  elevation,
  motion,
  cssVariables,
};

writeFileSync(OUT_TS, out);
writeFileSync(OUT_CSS, css);
writeFileSync(OUT_JSON, j(json) + "\n");
console.log(
  `tokens: ${Object.keys(palette.light).length} colours × 2 modes, ${Object.keys(spacing.desktop).length} spacing, ` +
    `${Object.keys(radiusByD.desktop).length} radii, ${Object.keys(textStyles).length} text styles, ` +
    `${Object.keys(elevation).length} elevations, ${Object.values(motion).reduce((n, g) => n + Object.keys(g).length, 0)} motion; ` +
    `${Object.keys(cssVariables).length} CSS variables`,
);
if (warnings.length) {
  console.log("\nFigma notes (flagged, not fixed):");
  for (const w of warnings) console.log("  - " + w);
}
