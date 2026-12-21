import type { FigmaMapping } from "../_story/figma";
import { WizPricingTier } from "../WizPricingTier/WizPricingTier";
import { WizPricingTable } from "./WizPricingTable";

// The Figma table is a slot; these are the tiers its default and two doc examples hold.
const TIERS: Record<string, [string, string][]> = {
  "5": [
    ["1–200", "$12.00"],
    ["201–300", "$11.40"],
    ["301–400", "$10.80"],
    ["401–500", "$10.20"],
    ["501+", "$9.60"],
  ],
  "3": [
    ["1–49", "$14.00"],
    ["50–199", "$12.50"],
    ["200+", "$11.00"],
  ],
  "6": [
    ["1–24", "$16.00"],
    ["25–99", "$15.00"],
    ["100–199", "$13.80"],
    ["200–399", "$12.60"],
    ["400–799", "$11.40"],
    ["800+", "$10.20"],
  ],
};

const mapping: FigmaMapping = {
  render: (p) => {
    const tiers = TIERS[String(p.Tiers)] ?? TIERS["5"]!;
    // The default and 3-tier examples have the first tier Active; the 6-tier one the last.
    const active = p.Tiers === "6" ? tiers.length - 1 : 0;
    return (
      <WizPricingTable>
        {tiers.map(([range, price], i) => (
          <WizPricingTier key={range} range={range} price={price} active={i === active} />
        ))}
      </WizPricingTable>
    );
  },
};
export default mapping;
