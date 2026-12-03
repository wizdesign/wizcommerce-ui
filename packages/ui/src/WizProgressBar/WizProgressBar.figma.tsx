import type { FigmaMapping } from "../_story/figma";
import { WizProgressBar } from "./WizProgressBar";
import type { WizProgressBarProps } from "./WizProgressBar.types";

// The value each Figma variant shows (track width minus its right padding); same at both sizes.
const VALUE: Record<string, number> = {
  Default: 90,
  Warning: 62.5,
  Critical: 96.875,
  Brand: 90,
};

const mapping: FigmaMapping = {
  render: (p) => (
    <WizProgressBar
      aria-label="Progress"
      value={VALUE[String(p.Variant)]!}
      variant={String(p.Variant).toLowerCase() as WizProgressBarProps["variant"]}
      size={p.Size as "sm" | "lg"}
    />
  ),
};
export default mapping;
