import type { FigmaMapping } from "../_story/figma";
import { WizSizePill } from "./WizSizePill";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizSizePill
      label={String(p.Label)}
      aria-label="23 by 23 feet"
      selected={p.State === "Selected"}
      disabled={p.State === "Disabled"}
      unavailable={p.State === "Unavailable"}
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
