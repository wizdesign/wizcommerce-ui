import type { FigmaMapping } from "../_story/figma";
import { WizMultiCartButton } from "./WizMultiCartButton";

// State=Open is the trigger while the switcher shows; the menu has its own Figma stories.
const mapping: FigmaMapping = {
  render: (p) => (
    <WizMultiCartButton
      count={p["Show count"] === false ? undefined : Number(p.Count)}
      open={p.State === "Open"}
    />
  ),
  state: (p) => (p.State === "Hover" ? { hover: true } : undefined),
};
export default mapping;
