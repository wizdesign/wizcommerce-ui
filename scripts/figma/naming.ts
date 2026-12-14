/** Figma layer / variant name → kebab-case code name ("Scan Barcode" → "scan-barcode"). */
export function kebab(name: string): string {
  return name
    .trim()
    .replace(/\s+1$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s/_=,]+/g, "-")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

/**
 * Brand marks keep their own colours and background tile. Matches the Figma names before and after
 * the December 2026 rename to Tabler-style names ("WizPilot" → "wiz-pilot"). Keep in step with
 * extract-icons.js, which runs inside Figma and can't import this.
 */
export const isBrandMark = (figmaName: string): boolean =>
  /^(wiz-?pilot|wizlogo\/|wiz-?mobile-?cart)/i.test(figmaName);

/** Icons the designers retired: kept in Figma as `deprecated/…` for old instances, never in code. */
export const isDeprecated = (figmaName: string): boolean => /^deprecated\//i.test(figmaName);
