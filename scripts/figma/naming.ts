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
