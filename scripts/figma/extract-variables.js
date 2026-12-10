// Run inside Figma (figma-console MCP `figma_execute`, fileKey mYoU1DbajxHWwC58oSpPsS).
// Read-only. Returns every local variable collection, text style and effect style.
// Save the returned JSON to design-data/figma-variables.json, then run `pnpm tokens`.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const byId = {};
vars.forEach((v) => (byId[v.id] = v));
const colById = {};
cols.forEach((c) => (colById[c.id] = c));
const hex = (c) => {
  const h = (x) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, "0");
  return "#" + h(c.r) + h(c.g) + h(c.b) + (c.a !== undefined && c.a < 1 ? h(c.a) : "");
};
const conv = (val) => {
  if (val && typeof val === "object" && val.type === "VARIABLE_ALIAS") {
    const t = byId[val.id];
    return { alias: t ? t.name : val.id };
  }
  if (
    val &&
    typeof val === "object" &&
    "color" in val &&
    val.color?.type === "VARIABLE_ALIAS"
  ) {
    const t = byId[val.color.id];
    return { alias: t ? t.name : val.color.id, opacity: val.opacity };
  }
  if (val && typeof val === "object" && "r" in val) return hex(val);
  return val;
};
const out = {
  extractedAt: new Date().toISOString(),
  fileKey: figma.fileKey,
  collections: cols.map((c) => ({
    name: c.name,
    modes: c.modes.map((m) => m.name),
    variables: c.variableIds
      .map((id) => byId[id])
      .filter(Boolean)
      .map((v) => {
        const values = {};
        c.modes.forEach((m) => (values[m.name] = conv(v.valuesByMode[m.modeId])));
        return {
          id: v.id,
          name: v.name,
          type: v.resolvedType,
          scopes: v.scopes,
          description: v.description,
          // Figma's code syntax: the CSS variable name designers see in Dev Mode.
          codeSyntax: v.codeSyntax,
          values,
        };
      }),
  })),
};
const bound = (o) =>
  Object.fromEntries(Object.entries(o || {}).map(([k, a]) => [k, byId[a.id]?.name ?? a.id]));
out.textStyles = (await figma.getLocalTextStylesAsync()).map((s) => ({
  id: s.id,
  name: s.name,
  description: s.description,
  fontName: s.fontName,
  fontSize: s.fontSize,
  lineHeight: s.lineHeight,
  letterSpacing: s.letterSpacing,
  textCase: s.textCase,
  textDecoration: s.textDecoration,
  bound: bound(s.boundVariables),
}));
out.effectStyles = (await figma.getLocalEffectStylesAsync()).map((s) => ({
  id: s.id,
  name: s.name,
  description: s.description,
  effects: s.effects.map((e) => ({
    type: e.type,
    color: e.color ? hex(e.color) : null,
    offset: e.offset,
    radius: e.radius,
    spread: e.spread,
    visible: e.visible,
    bound: bound(e.boundVariables),
  })),
}));
out.pad = "x".repeat(120000); // forces the MCP to save the result to a file
return out;
