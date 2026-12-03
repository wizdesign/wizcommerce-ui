// Run inside Figma (figma-console MCP `figma_execute`, fileKey mYoU1DbajxHWwC58oSpPsS).
// Read-only. Replace __SET__ and __DOCS__ with the component set and its "— Docs v2" frame ids.
// Returns: property definitions, every variant's layer tree (layout, paints and the variables
// bound to them, text styles, instance swaps), and the doc frame's text in reading order.
// Save with: tsx scripts/figma/save-result.ts <result.txt> design-data/components/<Name>.json
const SET_ID = "__SET__";
const DOCS_ID = "__DOCS__";

const set = await figma.getNodeByIdAsync(SET_ID);
const varCache = {};
const styleCache = {};
async function vname(alias) {
  if (!alias?.id) return undefined;
  if (!(alias.id in varCache)) {
    const v = await figma.variables.getVariableByIdAsync(alias.id);
    varCache[alias.id] = v ? v.name : alias.id;
  }
  return varCache[alias.id];
}
async function sname(id) {
  if (!id || typeof id !== "string") return undefined;
  if (!(id in styleCache)) {
    const s = await figma.getStyleByIdAsync(id);
    styleCache[id] = s ? s.name : id;
  }
  return styleCache[id];
}
const hex = (c) =>
  "#" +
  [c.r, c.g, c.b]
    .map((x) =>
      Math.round(x * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
const r2 = (x) => (typeof x === "number" ? Math.round(x * 100) / 100 : x);
async function paints(list) {
  if (!Array.isArray(list)) return list === figma.mixed ? "mixed" : undefined;
  const out = [];
  for (const p of list) {
    if (p.visible === false) continue;
    if (p.type === "SOLID")
      out.push({
        c: hex(p.color),
        o: p.opacity !== 1 ? r2(p.opacity) : undefined,
        v: await vname(p.boundVariables?.color),
      });
    else if (p.type === "IMAGE") out.push({ image: true, scale: p.scaleMode });
    else
      out.push({
        type: p.type,
        stops: p.gradientStops?.map((s) => [hex(s.color), r2(s.color.a), r2(s.position)]),
      });
  }
  return out.length ? out : undefined;
}
async function bound(n, keys) {
  const b = n.boundVariables || {};
  const o = {};
  for (const k of keys) if (b[k]) o[k] = await vname(b[k]);
  return Object.keys(o).length ? o : undefined;
}
async function walk(n, root) {
  const o = { n: n.name, t: n.type };
  if (!n.visible) o.hidden = true;
  o.w = r2(n.width);
  o.h = r2(n.height);
  if (n !== root) {
    o.x = r2(n.absoluteTransform[0][2] - root.absoluteTransform[0][2]);
    o.y = r2(n.absoluteTransform[1][2] - root.absoluteTransform[1][2]);
  }
  if (n.rotation) o.rot = r2(n.rotation);
  if (n.opacity !== undefined && n.opacity !== 1) o.opacity = r2(n.opacity);
  if (n.componentPropertyReferences && Object.keys(n.componentPropertyReferences).length)
    o.props = Object.fromEntries(
      Object.entries(n.componentPropertyReferences).map(([k, v]) => [k, v.split("#")[0]]),
    );
  if ("layoutMode" in n && n.layoutMode !== "NONE") {
    o.layout = {
      mode: n.layoutMode,
      pad: [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft].map(r2),
      gap: r2(n.itemSpacing),
      main: n.primaryAxisAlignItems,
      cross: n.counterAxisAlignItems,
      wrap: n.layoutWrap !== "NO_WRAP" ? n.layoutWrap : undefined,
    };
  }
  if ("layoutSizingHorizontal" in n)
    o.sizing = [n.layoutSizingHorizontal, n.layoutSizingVertical].join("/");
  if (n.minWidth) o.minW = n.minWidth;
  if (n.maxWidth) o.maxW = n.maxWidth;
  if (n.layoutPositioning === "ABSOLUTE") o.abs = true;
  if (n.layoutGrow) o.grow = n.layoutGrow;
  const b = await bound(n, [
    "paddingTop",
    "paddingRight",
    "paddingBottom",
    "paddingLeft",
    "itemSpacing",
    "counterAxisSpacing",
    "topLeftRadius",
    "topRightRadius",
    "bottomLeftRadius",
    "bottomRightRadius",
    "strokeWeight",
    "strokeTopWeight",
    "strokeBottomWeight",
    "strokeLeftWeight",
    "strokeRightWeight",
    "width",
    "height",
    "minWidth",
    "maxWidth",
    "minHeight",
    "opacity",
    "visible",
    "characters",
  ]);
  if (b) o.bound = b;
  if ("cornerRadius" in n) {
    const cr =
      n.cornerRadius === figma.mixed
        ? [n.topLeftRadius, n.topRightRadius, n.bottomRightRadius, n.bottomLeftRadius]
        : n.cornerRadius;
    if (cr) o.radius = cr;
  }
  if ("clipsContent" in n && n.clipsContent) o.clip = true;
  if ("fills" in n) o.fills = await paints(n.fills);
  if ("strokes" in n && n.strokes.length) {
    o.strokes = await paints(n.strokes);
    o.stroke = {
      w:
        n.strokeWeight === figma.mixed
          ? [n.strokeTopWeight, n.strokeRightWeight, n.strokeBottomWeight, n.strokeLeftWeight]
          : n.strokeWeight,
      align: n.strokeAlign,
      dash: n.dashPattern?.length ? n.dashPattern : undefined,
      cap: n.strokeCap !== "NONE" ? n.strokeCap : undefined,
    };
  }
  if ("effects" in n && n.effects.length) {
    o.effects =
      (await sname(n.effectStyleId)) ||
      n.effects
        .filter((e) => e.visible)
        .map((e) => ({
          t: e.type,
          c: e.color && hex(e.color),
          a: e.color && r2(e.color.a),
          x: e.offset?.x,
          y: e.offset?.y,
          blur: e.radius,
          spread: e.spread,
        }));
  }
  if (n.type === "TEXT") {
    o.text = n.characters;
    o.style =
      (await sname(n.textStyleId === figma.mixed ? undefined : n.textStyleId)) ||
      (n.textStyleId === figma.mixed
        ? "mixed"
        : { font: n.fontName, size: n.fontSize, lh: n.lineHeight });
    o.align = n.textAlignHorizontal;
    if (n.textAutoResize) o.resize = n.textAutoResize;
    if (n.textTruncation === "ENDING") o.truncate = n.maxLines || 1;
    if (n.textDecoration && n.textDecoration !== figma.mixed && n.textDecoration !== "NONE")
      o.decoration = n.textDecoration;
  }
  if (n.type === "INSTANCE") {
    const main = await n.getMainComponentAsync();
    if (main)
      o.main =
        main.parent?.type === "COMPONENT_SET"
          ? `${main.parent.name} / ${main.name}`
          : main.name;
  }
  const kids =
    "children" in n && n.type !== "INSTANCE"
      ? n.children
      : n.type === "INSTANCE"
        ? n.children
        : [];
  if (kids.length && !["VECTOR", "BOOLEAN_OPERATION"].includes(n.type)) {
    // Icon instances: the icon name is enough, skip their vectors.
    const isIcon =
      n.type === "INSTANCE" &&
      o.main &&
      !/^Wiz/.test(o.main) &&
      n.width <= 48 &&
      n.height <= 48;
    if (!isIcon) {
      o.c = [];
      for (const k of kids) o.c.push(await walk(k, root));
    }
  }
  return o;
}

const defs = {};
for (const [k, v] of Object.entries(set.componentPropertyDefinitions)) {
  const d = { type: v.type, default: v.defaultValue };
  if (v.variantOptions) d.options = v.variantOptions;
  if (v.type === "INSTANCE_SWAP") {
    const m = await figma.getNodeByIdAsync(v.defaultValue);
    d.defaultName = m?.name;
    d.preferred = v.preferredValues?.length;
  }
  defs[k.split("#")[0]] = d;
}
const variants = [];
for (const v of set.children)
  variants.push({ name: v.name, id: v.id, props: v.variantProperties, tree: await walk(v, v) });

let docs = null;
if (DOCS_ID && !DOCS_ID.startsWith("__")) {
  const d = await figma.getNodeByIdAsync(DOCS_ID);
  const texts = d.findAll((n) => n.type === "TEXT" && n.visible);
  const y0 = d.absoluteTransform[1][2],
    x0 = d.absoluteTransform[0][2];
  docs = texts
    .map((t) => ({
      y: Math.round(t.absoluteTransform[1][2] - y0),
      x: Math.round(t.absoluteTransform[0][2] - x0),
      s: t.characters,
    }))
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((t) => `${t.y}\t${t.x}\t${t.s.replace(/\n/g, " ⏎ ")}`);
}
return {
  name: set.name,
  id: set.id,
  description: set.description,
  defs,
  variants,
  docs,
  pad: "x".repeat(120000),
};
