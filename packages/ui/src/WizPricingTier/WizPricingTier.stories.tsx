import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizPricingTable } from "../WizPricingTable/WizPricingTable";
import { WizPricingTier } from "./WizPricingTier";

/** A tier only renders inside WizPricingTable; these stories show one tier in a table. */
const meta: Meta<typeof WizPricingTier> = {
  title: "Molecules/WizPricingTier",
  component: WizPricingTier,
  args: { range: "201–300", price: "$11.40", active: false },
  render: (args) => (
    <WizPricingTable>
      <WizPricingTier {...args} />
    </WizPricingTable>
  ),
};
export default meta;
type Story = StoryObj<typeof WizPricingTier>;

export const Playground: Story = {};
/** The tier that applies to the cart quantity: canvas fill, border/bold edge, semibold price. */
export const Active: Story = { args: { active: true } };
