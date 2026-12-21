import type { FigmaMapping } from "../_story/figma";
import { WizFilterDropdown } from "./WizFilterDropdown";
import { ChevronDownIcon, UserIcon } from "@wizdesign/icons";

// State=Open also draws a Filter WizDropdownMenu below the trigger. The Open stories show the
// trigger only (its border and chevron change are checked); the menu has its own Figma stories.
const mapping: FigmaMapping = {
  render: (p) => (
    <WizFilterDropdown
      label={String(p.Label)}
      subtext={p.Subtext === true ? String(p["Subtext text"]) : undefined}
      leadingIcon={p["Leading icon"] === true ? UserIcon : undefined}
      trailingIcon={p["Trailing icon"] === true ? ChevronDownIcon : undefined}
      size={p.Size as "sm" | "md" | "lg"}
      shape={p.Type === "Round" ? "round" : "square"}
      selected={p.State === "Selected"}
      open={p.State === "Open"}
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
