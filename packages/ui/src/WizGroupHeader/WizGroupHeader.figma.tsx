import type { FigmaMapping } from "../_story/figma";
import { WizGroupHeader } from "./WizGroupHeader";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizGroupHeader
      label={String(p.Label)}
      count={12}
      showCount={p["Show count"] === true}
      expanded={p.State === "Expanded"}
    />
  ),
  state: (p) =>
    p.Interaction === "Hover"
      ? { hover: true }
      : p.Interaction === "Focus"
        ? { focusVisible: true }
        : undefined,
};
export default mapping;
