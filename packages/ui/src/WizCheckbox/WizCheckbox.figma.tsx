import type { FigmaMapping } from "../_story/figma";
import { WizCheckbox } from "./WizCheckbox";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizCheckbox
      label={p.Label === "true" ? String(p["Label text"]) : undefined}
      aria-label={p.Label === "true" ? undefined : "Select row"}
      checked={p.Checked === "Checked"}
      indeterminate={p.Checked === "Indeterminate"}
      color={p.Color === "Black" ? "black" : "orange"}
      error={p.State === "Error"}
      disabled={p.State === "Disabled"}
      readOnly
    />
  ),
  state: (p) =>
    p.State === "Hover"
      ? { hover: true }
      : p.State === "Pressed"
        ? { active: true }
        : p.State === "Focus"
          ? { focusVisible: true }
          : undefined,
};
export default mapping;
