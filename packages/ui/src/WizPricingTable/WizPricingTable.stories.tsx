import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { WizPricingTier } from "../WizPricingTier/WizPricingTier";
import { WizButton } from "../WizButton/WizButton";
import { WizPricingTable } from "./WizPricingTable";

const TIERS: [string, string][] = [
  ["1–200", "$12.00"],
  ["201–300", "$11.40"],
  ["301–400", "$10.80"],
  ["401–500", "$10.20"],
  ["501+", "$9.60"],
];

const meta: Meta<typeof WizPricingTable> = {
  title: "Molecules/WizPricingTable",
  component: WizPricingTable,
  argTypes: { quantity: { control: { type: "range", min: 0, max: 600, step: 50 } } },
  args: { quantity: 250 },
  render: (args) => (
    <WizPricingTable {...args}>
      {TIERS.map(([range, price]) => (
        <WizPricingTier key={range} range={range} price={price} />
      ))}
    </WizPricingTable>
  ),
};
export default meta;
type Story = StoryObj<typeof WizPricingTable>;

/** With `quantity`, the table highlights the tier whose range holds it. */
export const Playground: Story = {};

/** Before anything is in the cart, the first tier is Active. */
export const Empty: Story = { args: { quantity: 0 } };

/** Without `quantity`, set `active` on the tier yourself. */
export const ActiveProp: Story = {
  args: { quantity: undefined },
  render: () => (
    <WizPricingTable>
      <WizPricingTier range="1–49" price="$14.00" />
      <WizPricingTier range="50–199" price="$12.50" active />
      <WizPricingTier range="200+" price="$11.00" />
    </WizPricingTable>
  ),
};

/** On a narrow screen the table scrolls sideways inside its container. */
export const Narrow: Story = {
  decorators: [(S) => <div style={{ width: 240 }}>{S()}</div>],
};

/** The quantity changes the Active tier, and a polite live region says "Now $11.40 each". */
export const FollowsTheQuantity: Story = {
  render: function Render() {
    const [quantity, setQuantity] = useState(150);
    return (
      <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <WizButton
            label="−50"
            variant="secondary"
            size="sm"
            onClick={() => setQuantity((q) => Math.max(0, q - 50))}
          />
          <span>Quantity: {quantity}</span>
          <WizButton
            label="+50"
            variant="secondary"
            size="sm"
            onClick={() => setQuantity((q) => q + 50)}
          />
        </div>
        <WizPricingTable quantity={quantity}>
          {TIERS.map(([range, price]) => (
            <WizPricingTier key={range} range={range} price={price} />
          ))}
        </WizPricingTable>
      </div>
    );
  },
};
