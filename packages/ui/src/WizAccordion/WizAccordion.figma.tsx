import type { FigmaMapping } from "../_story/figma";
import { WizBadge } from "../WizBadge";
import { WizAccordion } from "./WizAccordion";

// Figma's Content slot is empty in the component (it hugs to 36 px); Search stays off in every
// variant, so it is left out here.
const mapping: FigmaMapping = {
  render: (p) => (
    <WizAccordion
      title={String(p.Title)}
      badge={p.Badge === true ? <WizBadge label="Active" /> : undefined}
      action={p["Action Button"] === true ? { label: "Edit", onClick: () => {} } : undefined}
      expanded={p.State === "Expanded"}
      device={p.Device === "Mobile" ? "mobile" : "web"}
      style={{ width: p.Device === "Mobile" ? 375 : 560 }}
    >
      <div style={{ height: 36 }} />
    </WizAccordion>
  ),
  state: (p) =>
    p.Interaction === "Hover"
      ? { hover: true }
      : p.Interaction === "Focus"
        ? { focusVisible: true }
        : undefined,
  density: (p) => (p.Device === "Mobile" ? "mobile" : "desktop"),
};
export default mapping;
