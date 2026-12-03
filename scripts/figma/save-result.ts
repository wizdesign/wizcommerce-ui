// Saves a figma-console MCP result file (auto-saved by Claude Code) as clean, pretty JSON.
// Usage: tsx scripts/figma/save-result.ts <mcp-result.txt> <out.json>
import { readFileSync, writeFileSync } from "node:fs";

const [src, dest] = process.argv.slice(2);
if (!src || !dest) throw new Error("Usage: save-result <mcp-result.txt> <out.json>");
const raw = readFileSync(src, "utf8");
let data = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as Record<
  string,
  unknown
>;
if (data.result && typeof data.result === "object")
  data = data.result as Record<string, unknown>;
delete data.pad;
writeFileSync(dest, JSON.stringify(data, null, 1) + "\n");
console.log(`saved ${dest} (${Object.keys(data).join(", ")})`);
