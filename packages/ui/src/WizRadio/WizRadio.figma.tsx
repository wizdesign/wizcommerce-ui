import type { FigmaMapping } from "../_story/figma";
import { WizRadio } from "./WizRadio";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizRadio
      label={p.Label === "true" ? String(p["Label text"]) : undefined}
      aria-label={p.Label === "true" ? undefined : "Option"}
      checked={p.Selected === "Selected"}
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
