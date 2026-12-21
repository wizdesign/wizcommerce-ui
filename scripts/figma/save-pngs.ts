// Writes Figma PNG exports (base64, from an MCP result file) into design-data/figma-png/<Component>/
// along with the manifest that scripts/visual-diff.ts reads.
//
// Usage: tsx scripts/figma/save-pngs.ts <mcp-result.txt> <Component>
// The result must be { pngs: [{ name, id, png, variant?, storyId?, args?, mode?, density? }] }.
// Entries without storyId get one from <Component>'s rule below.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { kebab } from "./naming";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const [src, only] = process.argv.slice(2);
if (!src) throw new Error("Usage: save-pngs <mcp-result.txt> [Component]");

interface Png {
  name: string;
  id: string;
  png: string;
  variant?: string;
  storyId?: string;
  args?: Record<string, string>;
  mode?: "light" | "dark";
  density?: "desktop" | "tablet" | "mobile";
}
const raw = readFileSync(src, "utf8");
let data = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
if (data.result) data = data.result;
// Either { pngs } for one component (name given on the command line) or { out: { Name: pngs } }.
const batches: [string, Png[]][] = data.out
  ? Object.entries(data.out as Record<string, Png[]>)
  : [[only ?? "", data.pngs as Png[]]];
if (batches.some(([c]) => !c)) throw new Error("Give the component name for a { pngs } result");

// The colour token each Figma icon master is drawn with (most use icon/primary).
const iconColour = (() => {
  const file = resolve(root, "design-data/figma-icons.json");
  const { icons } = JSON.parse(readFileSync(file, "utf8")) as {
    icons: { id: string; els: { fills: { v?: string }[]; strokes: { v?: string }[] }[] }[];
  };
  const map = new Map<string, string>();
  for (const i of icons) {
    const v = i.els
      .flatMap((e) => [...e.strokes, ...e.fills])
      .find((p) => p.v?.startsWith("palette/icon/"))?.v;
    map.set(i.id, v ? v.replace("palette/", "") : "icon/primary");
  }
  return map;
})();

const rules: Record<string, (p: Png) => { storyId: string; args?: Record<string, string> }> = {
  Icons: (p) => ({
    storyId: "foundations-icons--one",
    args: {
      name: kebab(p.name),
      tone: (iconColour.get(p.id) ?? "icon/primary").replace("icon/", ""),
    },
  }),
};

/** The Storybook section a component's own stories use ("Atoms", "Molecules"…); default Atoms. */
const section = (component: string) => {
  const stories = resolve(root, "packages/ui/src", component, `${component}.stories.tsx`);
  const m = existsSync(stories)
    ? new RegExp(`title: "([^"/]+)/${component}"`).exec(readFileSync(stories, "utf8"))
    : null;
  return m?.[1] ?? "Atoms";
};

for (const [component, pngs] of batches) {
  const dir = resolve(root, "design-data/figma-png", component);
  mkdirSync(dir, { recursive: true });
  const manifest = pngs.map((p) => {
    const file = `${kebab(p.variant ?? p.name)}.png`;
    writeFileSync(resolve(dir, file), Buffer.from(p.png, "base64"));
    // Default: the generated "Figma variants" story with the same name as the variant.
    const story = p.storyId
      ? { storyId: p.storyId, args: p.args }
      : (rules[component]?.(p) ?? {
          story: {
            title: `${section(component)}/${component}/Figma variants`,
            name: p.variant ?? p.name,
          },
        });
    return {
      variant: p.variant ?? p.name,
      nodeId: p.id,
      file,
      ...story,
      ...(p.mode ? { mode: p.mode } : {}),
      ...(p.density ? { density: p.density } : {}),
    };
  });
  writeFileSync(resolve(dir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(
    `${component}: ${manifest.length} Figma PNGs saved to design-data/figma-png/${component}`,
  );
}
