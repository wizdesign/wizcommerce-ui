import type { FigmaMapping } from "../_story/figma";
import { WizSwitch } from "./WizSwitch";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizSwitch
      aria-label="Notify the customer"
      size={p.Size as "sm" | "md"}
      checked={p.Checked === "On"}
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
