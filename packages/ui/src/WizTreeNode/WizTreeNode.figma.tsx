import type { FigmaMapping } from "../_story/figma";
import { WizTreeNode } from "./WizTreeNode";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizTreeNode
      label={String(p.Label)}
      count={String(p.Count)}
      showCount={p["Show count"] === true}
      depth={Number(p.Depth) as 0 | 1 | 2}
      hasChildren={p.HasChildren === "true"}
      expanded={p.Expanded === "true"}
      disabled={p.State === "Disabled"}
    />
  ),
  state: (p) =>
    p.State === "Hover"
      ? { hover: true }
      : p.State === "Focus"
        ? { focusVisible: true }
        : undefined,
};
export default mapping;
