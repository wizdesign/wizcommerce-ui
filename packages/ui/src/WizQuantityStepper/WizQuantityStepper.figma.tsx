import type { FigmaMapping } from "../_story/figma";
import { WizQuantityStepper } from "./WizQuantityStepper";

// Every Figma variant shows Quantity 12. Minimum is "at the minimum", so min = 12 there;
// Default is "above the minimum", so min stays 1.
const mapping: FigmaMapping = {
  render: (p) => (
    <WizQuantityStepper
      productName="Sofa set"
      value={p.State === "Add" ? 0 : 12}
      min={p.State === "Minimum" ? 12 : 1}
      readOnly={p.State === "Read-only"}
      size={p.Size as "sm" | "md"}
      shape={p.Shape === "Round" ? "round" : "square"}
    />
  ),
};
export default mapping;
