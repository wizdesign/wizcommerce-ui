# Reading Figma

The Figma file is read-only for this repo. Everything below only reads it.

Figma is read through the figma-console MCP's `figma_execute` (Desktop Bridge plugin), against the
file key `mYoU1DbajxHWwC58oSpPsS`. Results over the MCP's size limit are saved by Claude Code to a
`tool-results/*.txt` file, which these scripts read.

| What                                  | Run in Figma                                                                                                                        | Save it with                                                               | Then                      |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------- |
| Variables, text styles, effect styles | `extract-variables.js`                                                                                                              | `tsx scripts/figma/save-result.ts <file> design-data/figma-variables.json` | `pnpm tokens`             |
| Icons (frame 458:2) geometry          | `extract-icons.js`                                                                                                                  | `tsx scripts/figma/save-result.ts <file> design-data/figma-icons.json`     | `pnpm icons`              |
| PNG exports at 2× for visual diffs    | `node.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 2 } })`, returned as `{ pngs: [{ name, id, png: base64 }] }` | `tsx scripts/figma/save-pngs.ts <file> <Component>`                        | `pnpm visual <Component>` |

`exportAsync` with `SVG_STRING` hangs the bridge on this file, so icons are rebuilt from
`vectorPaths` instead. PNG export works.
