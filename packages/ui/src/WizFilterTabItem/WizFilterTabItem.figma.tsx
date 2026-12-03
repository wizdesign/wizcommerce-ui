import type { FigmaMapping } from "../_story/figma";
import { WizFilterTabItem } from "./WizFilterTabItem";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizFilterTabItem
      label={String(p.Label)}
      count={Number(p.Count)}
      applied={p.Applied === true}
      selected={p.State === "Selected"}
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
