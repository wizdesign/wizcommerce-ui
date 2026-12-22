import type { FigmaMapping } from "../_story/figma";
import { WizPricingTable } from "../WizPricingTable/WizPricingTable";
import { WizPricingTier } from "./WizPricingTier";

const mapping: FigmaMapping = {
  // A tier only renders inside the table. Figma draws this component on its own, outside the
  // table's rounded clip, so the corners are square here.
  render: (p) => (
    <WizPricingTable style={{ borderRadius: 0 }}>
      <WizPricingTier
        range={String(p.Range)}
        price={String(p.Price)}
        active={p.State === "Active"}
      />
    </WizPricingTable>
  ),
};
export default mapping;
