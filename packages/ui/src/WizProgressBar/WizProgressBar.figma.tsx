import type { FigmaMapping } from "../_story/figma";
import { WizProgressBar } from "./WizProgressBar";
import type { WizProgressBarProps } from "./WizProgressBar.types";

// The value each Figma variant shows: track width minus its right padding.
const VALUE: Record<string, Record<string, number>> = {
  Default: { lg: (288 / 320) * 100, sm: (190 / 215) * 100 },
  Warning: { lg: (200 / 320) * 100, sm: (121 / 215) * 100 },
  Critical: { lg: (310 / 320) * 100, sm: (203 / 215) * 100 },
  Brand: { lg: (288 / 320) * 100, sm: (193 / 215) * 100 },
};

const mapping: FigmaMapping = {
  render: (p) => (
    <WizProgressBar
      aria-label="Progress"
      value={VALUE[String(p.Variant)]![String(p.Size)]!}
      variant={String(p.Variant).toLowerCase() as WizProgressBarProps["variant"]}
      size={p.Size as "sm" | "lg"}
    />
  ),
};
export default mapping;
