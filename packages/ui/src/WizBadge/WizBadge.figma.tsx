import type { FigmaMapping } from "../_story/figma";
import { WizBadge } from "./WizBadge";
import type { WizBadgeColor, WizBadgeProps } from "./WizBadge.types";

const TYPE: Record<string, WizBadgeProps["type"]> = {
  Filled: "filled",
  "Filled with indicator": "filled-indicator",
  Outlined: "outlined",
  Inline: "inline",
};

const mapping: FigmaMapping = {
  render: (p) => (
    <WizBadge
      label={String(p.Label)}
      type={TYPE[String(p.Type)]}
      color={String(p.Color).toLowerCase().replace(" - ", "-") as WizBadgeColor}
      size={p.Size as "sm" | "md"}
      shape={String(p.Shape).toLowerCase() as "rounded" | "squared"}
      iconPosition={String(p["Icon Position"]).toLowerCase() as "trailing" | "leading"}
      showDotIcon={p["Dot Icon"] === true}
      showInfoIcon={p["Info Icon"] === true}
    />
  ),
};
export default mapping;
