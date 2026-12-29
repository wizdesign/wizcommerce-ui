import type { FigmaMapping } from "../_story/figma";
import { WizFilterDropdown } from "./WizFilterDropdown";
import { ChevronDownIcon, UserIcon } from "@wizdesign/icons";
import { FilterPanel } from "../WizDropdownMenu/WizDropdownMenu.figma";

// State=Open also draws the Filter WizDropdownMenu panel 8px (spacing/2) below the trigger, left
// edges aligned, as Figma does. The panel is drawn in place (no popper) so the frame can be diffed.
const MENU_GAP = 8;
const TRIGGER_H = { sm: 32, md: 40, lg: 44 } as const;
const mapping: FigmaMapping = {
  render: (p) => {
    const size = p.Size as "sm" | "md" | "lg";
    const trigger = (
      <WizFilterDropdown
        label={String(p.Label)}
        subtext={p.Subtext === true ? String(p["Subtext text"]) : undefined}
        leadingIcon={p["Leading icon"] === true ? UserIcon : undefined}
        trailingIcon={p["Trailing icon"] === true ? ChevronDownIcon : undefined}
        size={size}
        shape={p.Type === "Round" ? "round" : "square"}
        selected={p.State === "Selected"}
        open={p.State === "Open"}
        disabled={p.State === "Disabled"}
      />
    );
    if (p.State !== "Open") return trigger;
    return (
      <div style={{ position: "relative", display: "inline-block" }}>
        {trigger}
        <div style={{ position: "absolute", left: 0, top: TRIGGER_H[size] + MENU_GAP }}>
          <FilterPanel />
        </div>
      </div>
    );
  },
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
