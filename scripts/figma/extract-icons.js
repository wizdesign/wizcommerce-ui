// Run inside Figma (figma-console MCP `figma_execute`, fileKey mYoU1DbajxHWwC58oSpPsS, timeout 120000).
// Read-only. Returns the vector geometry of every icon component in frame "Icons" (458:2).
// exportAsync(SVG) hangs the bridge on this file, so geometry is read from vectorPaths instead.
// Save with: tsx scripts/figma/save-result.ts <result.txt> design-data/figma-icons.json
// then `pnpm icons`.
const f = await figma.getNodeByIdAsync("458:2");
const hex = (c) =>
  "#" +
  [c.r, c.g, c.b]
    .map((x) =>
      Math.round(x * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
const r = (x) => Math.round(x * 1000) / 1000;
const mul = (A, B) => [
  [
    A[0][0] * B[0][0] + A[0][1] * B[1][0],
    A[0][0] * B[0][1] + A[0][1] * B[1][1],
    A[0][0] * B[0][2] + A[0][1] * B[1][2] + A[0][2],
  ],
  [
    A[1][0] * B[0][0] + A[1][1] * B[1][0],
    A[1][0] * B[0][1] + A[1][1] * B[1][1],
    A[1][0] * B[0][2] + A[1][1] * B[1][2] + A[1][2],
  ],
];
const inv = (M) => {
  const [a, b, c] = M[0],
    [d, e, g] = M[1];
  const det = a * e - b * d;
  return [
    [e / det, -b / det, (b * g - c * e) / det],
    [-d / det, a / det, (c * d - a * g) / det],
  ];
};
const vars = {};
async function varName(p) {
  const id = p.boundVariables?.color?.id;
  if (!id) return null;
  if (!vars[id]) {
    const v = await figma.variables.getVariableByIdAsync(id);
    vars[id] = v ? v.name : id;
  }
  return vars[id];
}
async function paint(p, w, h, defs, key) {
  if (p.type === "SOLID")
    return { color: hex(p.color), opacity: p.opacity ?? 1, v: await varName(p) };
  if (p.type === "GRADIENT_LINEAR") {
    const T = inv([p.gradientTransform[0], p.gradientTransform[1]]);
    const pt = (x, y) => [
      (T[0][0] * x + T[0][1] * y + T[0][2]) * w,
      (T[1][0] * x + T[1][1] * y + T[1][2]) * h,
    ];
    const s = pt(0, 0.5),
      e = pt(1, 0.5);
    defs.push(
      `<linearGradient id="${key}" x1="${r(s[0])}" y1="${r(s[1])}" x2="${r(e[0])}" y2="${r(e[1])}" gradientUnits="userSpaceOnUse">` +
        p.gradientStops
          .map(
            (g) =>
              `<stop offset="${r(g.position)}" stop-color="${hex(g.color)}"${g.color.a < 1 ? ` stop-opacity="${r(g.color.a)}"` : ""}/>`,
          )
          .join("") +
        `</linearGradient>`,
    );
    return { grad: key };
  }
  return { unsupported: p.type };
}
const out = [];
for (const c of f.children) {
  if (c.type !== "COMPONENT") continue; // component sets (WizNavIconButton etc.) are components, not icons
  // Place layers relative to the icon's on-canvas box, so a rotated or flipped icon component
  // comes out the way it looks in Figma (and in its PNG export).
  const bb = c.absoluteBoundingBox;
  const base = [
    [1, 0, -bb.x],
    [0, 1, -bb.y],
  ];
  const els = [],
    defs = [];
  let gi = 0;
  // Same rule as isBrandMark in naming.ts (this runs inside Figma, so it can't import it).
  if (/^(wiz-?pilot|wizlogo\/|wiz-?mobile-?cart)/i.test(c.name)) {
    // Brand marks keep their own background tile (e.g. the dark WizPilot Mark square).
    const fills = [];
    for (const p of c.fills || [])
      if (p.visible !== false)
        fills.push(await paint(p, c.width, c.height, defs, `g_bg_${gi++}`));
    if (fills.length)
      els.push({
        type: "RECTANGLE",
        name: "background",
        tf: "matrix(1 0 0 1 0 0)",
        opacity: 1,
        fills,
        strokes: [],
        w: c.width,
        h: c.height,
        rx: typeof c.cornerRadius === "number" ? c.cornerRadius : c.topLeftRadius,
      });
  }
  const leaves = c.findAll(
    (n) => n.visible && !("children" in n && n.type !== "BOOLEAN_OPERATION"),
  );
  for (const n of leaves) {
    let hidden = false,
      p = n.parent;
    while (p && p !== c) {
      if (!p.visible) hidden = true;
      p = p.parent;
    }
    if (hidden) continue;
    const M = mul(base, n.absoluteTransform);
    const tf = `matrix(${r(M[0][0])} ${r(M[1][0])} ${r(M[0][1])} ${r(M[1][1])} ${r(M[0][2])} ${r(M[1][2])})`;
    const key = () => `g${c.id.replace(/[:;]/g, "_")}_${gi++}`;
    const fills = [];
    for (const p of n.fills || [])
      if (p.visible !== false) fills.push(await paint(p, n.width, n.height, defs, key()));
    const strokes = [];
    for (const p of n.strokes || [])
      if (p.visible !== false) strokes.push(await paint(p, n.width, n.height, defs, key()));
    const item = { type: n.type, name: n.name, tf, opacity: n.opacity, fills, strokes };
    if (strokes.length)
      Object.assign(item, {
        sw: n.strokeWeight,
        cap: n.strokeCap,
        join: n.strokeJoin,
        align: n.strokeAlign,
        dash: n.dashPattern,
        miter: n.strokeMiterLimit,
      });
    if (n.type === "VECTOR")
      item.paths = n.vectorPaths.map((v) => ({ d: v.data, rule: v.windingRule }));
    else if (n.type === "RECTANGLE")
      Object.assign(item, {
        w: n.width,
        h: n.height,
        rx: typeof n.cornerRadius === "number" ? n.cornerRadius : n.topLeftRadius,
      });
    else item.fillGeo = (n.fillGeometry || []).map((v) => ({ d: v.data, rule: v.windingRule }));
    els.push(item);
  }
  const rb = c.absoluteRenderBounds;
  out.push({
    name: c.name,
    id: c.id,
    w: bb.width,
    h: bb.height,
    desc: c.description,
    els,
    defs,
    renderBox: rb ? { x: rb.x - bb.x, y: rb.y - bb.y, w: rb.width, h: rb.height } : null,
    rotation: c.rotation,
    clips: c.clipsContent,
  });
}
return { icons: out, pad: "x".repeat(10) };
