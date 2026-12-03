import type { FigmaMapping, FigmaProps } from "../_story/figma";
import data from "../../../../design-data/components/WizBadge.json";
import type { IconName } from "../icons";
import { WizBadge } from "./WizBadge";
import type { WizBadgeColor, WizBadgeProps } from "./WizBadge.types";

const TYPE: Record<string, WizBadgeProps["type"]> = {
  Filled: "filled",
  "Filled with indicator": "filled-indicator",
  Outlined: "outlined",
  Inline: "inline",
};

// Figma bug: on most Squared variants the info icon isn't tied to "Info Icon" and always shows.
// The story reproduces what each variant actually shows, so the rest of it is still checked.
const iconShown = (p: FigmaProps) =>
  data.variants
    .find((v) => Object.entries(v.props).every(([k, val]) => p[k] === val))
    ?.tree.c?.some((n) => n.n === "info-icon" && !("hidden" in n)) ?? false;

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
      showInfoIcon={iconShown(p)}
      icon={"info-circle" satisfies IconName}
    />
  ),
};
export default mapping;
