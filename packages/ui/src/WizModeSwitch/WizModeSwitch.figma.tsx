import type { FigmaMapping } from "../_story/figma";
import { WizModeSwitch } from "./WizModeSwitch";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizModeSwitch
      checked={p.Mode === "Select"}
      styleVariant={p.Style === "Light" ? "light" : "filled"}
      orderLabel={String(p["Order label"])}
      selectLabel={String(p["Select label"])}
      disabled={p.State === "Disabled"}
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
