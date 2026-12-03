import type { FigmaMapping } from "../_story/figma";
import { WizCategoryPill } from "./WizCategoryPill";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizCategoryPill
      label={String(p.Label)}
      count={String(p.Count)}
      showCount={p["Show count"] === true}
      selected={p.State === "Selected"}
      disabled={p.State === "Disabled"}
      shape={p.Shape === "Square" ? "square" : "round"}
      color={p.Color === "Black" ? "black" : "white"}
      onRemove={p["Cross Button"] === true ? () => {} : undefined}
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
