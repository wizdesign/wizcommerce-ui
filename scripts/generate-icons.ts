/**
 * Generates one React component per Figma icon from design-data/figma-icons.json
 * (Figma frame "Icons", node 458:2, read by scripts/figma/extract-icons.js).
 *
 * Icons that design-data/tabler-map.json says are Tabler drawings (written by
 * `pnpm map-icons`) wrap that @tabler/icons-react component. The rest are drawn from Figma's
 * geometry. The map records a fingerprint of each Figma drawing; if an icon has been redrawn
 * since, this stops and asks for `pnpm map-icons`, so the change is checked against Tabler.
 *
 * Output: packages/icons/src/generated/*.tsx + index.ts with the IconName union and a
 * name → component registry used by `<WizIcon name="…" />`.
 *
 * Monochrome icons draw with `currentColor`, so they take the colour of the text around them.
 * Brand marks (wiz-pilot, WizLogo/*, wiz-mobile-cart) keep their own colours. Icons the designers
 * retired (`deprecated/…` in Figma, kept there for old instances) get no component, the way
 * `pnpm tokens` skips deprecated variables.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { fingerprint } from "./figma/fingerprint";
import { isBrandMark, isDeprecated, kebab } from "./figma/naming";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = resolve(root, "design-data/figma-icons.json");
const MAP = resolve(root, "design-data/tabler-map.json");
const OUT = resolve(root, "packages/icons/src/generated");

const tablerMap = (
  JSON.parse(readFileSync(MAP, "utf8")) as {
    icons: Record<
      string,
      ({ source: "tabler"; tabler: string } | { source: "figma" }) & { drawing: string }
    >;
  }
).icons;
// @tabler/icons-react is a dependency of packages/icons, so resolve it from there.
const tablerReact = dirname(
  createRequire(resolve(root, "packages/icons/package.json")).resolve(
    "@tabler/icons-react/package.json",
  ),
);

interface Paint {
  color?: string;
  opacity?: number;
  v?: string | null;
  grad?: string;
  unsupported?: string;
}
interface El {
  type: string;
  name: string;
  tf: string;
  opacity: number;
  fills: Paint[];
  strokes: Paint[];
  sw?: number;
  cap?: string;
  join?: string;
  align?: string;
  dash?: number[];
  miter?: number;
  paths?: { d: string; rule: string }[];
  w?: number;
  h?: number;
  rx?: number;
  fillGeo?: { d: string; rule: string }[];
}
interface Icon {
  name: string;
  id: string;
  w: number;
  h: number;
  desc?: string;
  els: El[];
  defs: string[];
}

const icons = (JSON.parse(readFileSync(SRC, "utf8")) as { icons: Icon[] }).icons.filter(
  (icon) => !isDeprecated(icon.name),
);
const notes: string[] = [];

const isBrand = isBrandMark;

const pascal = (k: string) =>
  k
    .split("-")
    .map((p) => (p ? p[0]!.toUpperCase() + p.slice(1) : ""))
    .join("");

const r = (n: number) => Math.round(n * 1000) / 1000;
const CAP: Record<string, string> = { ROUND: "round", SQUARE: "square", NONE: "butt" };
const JOIN: Record<string, string> = { ROUND: "round", MITER: "miter", BEVEL: "bevel" };

function paintAttr(
  p: Paint | undefined,
  kind: "fill" | "stroke",
  brand: boolean,
  gradPrefix: string,
) {
  if (!p) return { [kind]: "none" };
  if (p.grad) return { [kind]: `url(#${gradPrefix}${p.grad})` };
  if (p.unsupported) {
    notes.push(`unsupported paint ${p.unsupported}`);
    return { [kind]: "currentColor" };
  }
  // Variable-bound near-black, or any colour in a monochrome icon → currentColor.
  const mono =
    !brand || (p.v && /(text|icon)\/primary|gray\/950/.test(p.v)) || p.color === "#0a0a0a";
  const out: Record<string, string> = { [kind]: mono ? "currentColor" : p.color! };
  if (p.opacity !== undefined && p.opacity < 1) out[`${kind}Opacity`] = String(r(p.opacity));
  return out;
}

/** Rounds path coordinates to 3 decimals: same shape, a fraction of the file size. */
const tidy = (d: string) => d.replace(/-?\d+\.\d+(e-?\d+)?/g, (n) => String(r(Number(n))));

const attrs = (o: Record<string, string | number | undefined>) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}="${v}"`)
    .join(" ");

const IDENTITY = "matrix(1 0 0 1 0 0)";

function render(icon: Icon, brand: boolean): { body: string; defs: string } {
  const out: string[] = [];
  const gradPrefix = `wiz-${kebab(icon.name)}-`;
  for (const el of icon.els) {
    if (el.fills.length > 1 || el.strokes.length > 1)
      notes.push(
        `${icon.name}: layer "${el.name}" has several paints; only the top one is used`,
      );
    const fill = el.fills[el.fills.length - 1];
    const stroke = el.strokes[el.strokes.length - 1];
    if (!fill && !stroke) continue; // invisible bounding boxes
    const common: Record<string, string | number | undefined> = {
      transform: el.tf === IDENTITY ? undefined : el.tf,
      opacity: el.opacity < 1 ? r(el.opacity) : undefined,
      ...paintAttr(fill, "fill", brand, gradPrefix),
    };
    if (stroke) {
      if (el.align && el.align !== "CENTER")
        notes.push(`${icon.name}: layer "${el.name}" has ${el.align} stroke; drawn centred`);
      Object.assign(common, paintAttr(stroke, "stroke", brand, gradPrefix), {
        strokeWidth: r(el.sw ?? 1),
        strokeLinecap: CAP[el.cap ?? "NONE"] ?? "round",
        strokeLinejoin: JOIN[el.join ?? "MITER"] ?? "round",
        strokeDasharray: el.dash?.length ? el.dash.join(" ") : undefined,
        // Figma keeps the stroke weight when an icon instance is resized (a 12 px check is still
        // 1.5 px), so the stroke must not scale with the SVG.
        vectorEffect: "non-scaling-stroke",
      });
    }
    if (el.type === "VECTOR") {
      for (const p of el.paths ?? [])
        out.push(
          `<path ${attrs({ d: tidy(p.d), fillRule: p.rule === "EVENODD" ? "evenodd" : undefined, ...common })} />`,
        );
    } else if (el.type === "RECTANGLE") {
      out.push(
        `<rect ${attrs({ width: r(el.w!), height: r(el.h!), rx: el.rx ? r(el.rx) : undefined, ...common })} />`,
      );
    } else if (el.fillGeo) {
      // Text and other shapes: Figma's outlined geometry is already in the layer's space.
      for (const p of el.fillGeo)
        out.push(
          `<path ${attrs({ d: tidy(p.d), fillRule: p.rule === "EVENODD" ? "evenodd" : undefined, ...common })} />`,
        );
    } else notes.push(`${icon.name}: layer type ${el.type} skipped`);
  }
  const defs = icon.defs
    .map((d) =>
      d
        .replace(/id="/g, `id="${gradPrefix}`)
        .replace(/gradientUnits=/g, "gradientUnits=")
        .replace(/stop-color=/g, "stopColor=")
        .replace(/stop-opacity=/g, "stopOpacity="),
    )
    .join("");
  return { body: out.join("\n      "), defs };
}

// Check every icon against the map before touching the output, so a failure leaves the
// generated files as they were.
const missing: string[] = [];
const redrawn: string[] = [];
for (const icon of icons) {
  const mapped = tablerMap[kebab(icon.name)];
  if (!mapped) missing.push(kebab(icon.name));
  else if (mapped.drawing !== fingerprint(icon)) redrawn.push(kebab(icon.name));
}
if (missing.length || redrawn.length)
  throw new Error(
    [
      missing.length ? `Not in design-data/tabler-map.json: ${missing.join(", ")}.` : "",
      redrawn.length ? `Changed in Figma since the map was made: ${redrawn.join(", ")}.` : "",
      "Run pnpm map-icons to check them against Tabler, then pnpm icons.",
    ]
      .filter(Boolean)
      .join("\n"),
  );

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const names = new Map<string, string>();
const entries: { key: string; comp: string; figma: string; id: string }[] = [];
for (const icon of icons) {
  const key = kebab(icon.name);
  if (names.has(key))
    throw new Error(`Icon name clash: "${icon.name}" and "${names.get(key)}" → ${key}`);
  names.set(key, icon.name);
  const comp = `${pascal(key)}Icon`;
  const mapped = tablerMap[key]!;
  if (mapped.source === "tabler") {
    const tabler = `Icon${pascal(mapped.tabler)}`;
    if (!existsSync(resolve(tablerReact, `dist/esm/icons/${tabler}.mjs`)))
      throw new Error(`${key}: @tabler/icons-react has no ${tabler}`);
    const drawn = mapped.tabler === key ? "" : ` (Tabler's "${mapped.tabler}")`;
    // Tabler's file for this one icon, not the package root: a dev server (Vite pre-bundles
    // dependencies) would otherwise load all of Tabler's icons. The CommonJS build maps it back
    // to the root (packages/icons/tsup.config.ts), because these files are ES modules only.
    const file = `// AUTO-GENERATED by scripts/generate-icons.ts from Figma "${icon.name}" (${icon.id})${drawn}. Do not edit.
import ${tabler} from "@tabler/icons-react/icons/${tabler}";
import { fromTabler } from "../fromTabler";

// Pure: bundlers may drop this icon when nothing imports it.
export const ${comp} = /* @__PURE__ */ fromTabler("${key}", ${tabler});
`;
    writeFileSync(resolve(OUT, `${comp}.tsx`), file);
    entries.push({ key, comp, figma: icon.name, id: icon.id });
    continue;
  }
  const brand = isBrand(icon.name);
  const { body, defs } = render(icon, brand);
  const vb = `0 0 ${r(Math.round(icon.w * 100) / 100)} ${r(Math.round(icon.h * 100) / 100)}`;
  const file = `// AUTO-GENERATED by scripts/generate-icons.ts from Figma "${icon.name}" (${icon.id}). Do not edit.
import { createIcon } from "../createIcon";

// Pure: bundlers may drop this icon when nothing imports it.
export const ${comp} = /* @__PURE__ */ createIcon("${key}", "${vb}", (
  <>
      ${defs ? `<defs>${defs}</defs>\n      ` : ""}${body}
  </>
));
`;
  writeFileSync(resolve(OUT, `${comp}.tsx`), file);
  entries.push({ key, comp, figma: icon.name, id: icon.id });
}

entries.sort((a, b) => a.key.localeCompare(b.key));
const index = `// AUTO-GENERATED by scripts/generate-icons.ts. Do not edit.
import type { WizIconComponent } from "../createIcon";
${entries.map((e) => `import { ${e.comp} } from "./${e.comp}";`).join("\n")}

export {
${entries.map((e) => `  ${e.comp},`).join("\n")}
};

/** Every icon in the Figma Iconography page, by its code name. */
export type IconName =
${entries.map((e) => `  | "${e.key}"`).join("\n")};

export const iconNames: readonly IconName[] = [
${entries.map((e) => `  "${e.key}",`).join("\n")}
];

/** Code name → Figma layer name, for tracing an icon back to the file. */
export const iconFigmaNames: Record<IconName, string> = {
${entries.map((e) => `  "${e.key}": ${JSON.stringify(`${e.figma} (${e.id})`)},`).join("\n")}
};

export const iconRegistry: Record<IconName, WizIconComponent> = {
${entries.map((e) => `  "${e.key}": ${e.comp},`).join("\n")}
};
`;
writeFileSync(resolve(OUT, "index.ts"), index);

const fromTabler = Object.values(tablerMap).filter((m) => m.source === "tabler").length;
console.log(
  `icons: ${entries.length} components written to packages/icons/src/generated ` +
    `(${fromTabler} drawn by Tabler, ${entries.length - fromTabler} from Figma)`,
);
const renamed = entries.filter((e) => e.figma !== e.key).map((e) => `${e.figma} → ${e.key}`);
console.log(`names normalised to kebab-case: ${renamed.length}`);
const uniq = [...new Set(notes)];
if (uniq.length) {
  console.log("\nNotes:");
  for (const n of uniq) console.log("  - " + n);
}
