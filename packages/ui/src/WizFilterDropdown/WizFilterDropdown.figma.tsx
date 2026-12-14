import type { FigmaMapping } from "../_story/figma";
import { WizFilterDropdown } from "./WizFilterDropdown";
import { ChevronDownIcon, UserIcon } from "@wiz-design/icons";

// State=Open also draws the WizDropdownMenu below the trigger. That menu is a Phase 3 molecule,
// so the Open stories show the trigger only (its border and chevron change are checked).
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
