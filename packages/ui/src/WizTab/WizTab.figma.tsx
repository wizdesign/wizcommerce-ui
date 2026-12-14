import type { FigmaMapping } from "../_story/figma";
import { WizTab } from "./WizTab";
import type { WizTabVariant } from "./WizTab.types";
import { LayoutGridIcon, ListViewIcon } from "@wizdesign/icons";

const VARIANT: Record<string, WizTabVariant> = {
  Chip: "chip",
  Underline: "underline",
  "Chip - rounded": "chip-rounded",
  "Chip - square": "chip-square",
  Segment: "segment",
  "Segment - icon": "segment-icon",
  "Segment - small": "segment-small",
};

const mapping: FigmaMapping = {
  render: (p) => (
    <WizTab
      label={String(p.Label)}
      variant={VARIANT[String(p.Type)]}
      selected={p.State === "Active"}
      disabled={p.State === "Disabled"}
      count={String(p.Count)}
      notification={
        p["Red Notification"] === true
          ? "red"
          : p["Grey Notification"] === true
            ? "grey"
            : undefined
      }
      showChevron={p.Chevron === true}
      // Figma's Segment - icon draws grid-view when Active and list-view otherwise.
      icon={p.State === "Active" ? LayoutGridIcon : ListViewIcon}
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
