import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { hidden, pick } from "../_story/controls";
import { WizPaymentMethod } from "./WizPaymentMethod";

const meta: Meta<typeof WizPaymentMethod> = {
  title: "Molecules/WizPaymentMethod",
  component: WizPaymentMethod,
  argTypes: {
    brand: pick(["visa", "mastercard", "rupay", "other"]),
    brandLabel: pick(["AMEX", "Discover", "Diners Club", "JCB"]),
    label: hidden,
    name: hidden,
    value: hidden,
    onChange: hidden,
    inputProps: hidden,
  },
  args: { last4: "0940", brand: "visa", brandLabel: "AMEX", checked: false },
  render: (args) => <WizPaymentMethod {...args} name="playground" style={{ width: 380 }} />,
};
export default meta;
type Story = StoryObj<typeof WizPaymentMethod>;

export const Playground: Story = {};

const CARDS = [
  { last4: "0940", brand: "visa" },
  { last4: "5521", brand: "mastercard" },
  { last4: "3008", brand: "rupay" },
  { last4: "1007", brand: "other", brandLabel: "AMEX" },
] as const;

/**
 * Choosing a saved card at checkout: a radio group, the default card first, 12 px apart.
 * Click a card, or Tab in and use the arrow keys.
 */
export const Picker: Story = {
  render: function Picker() {
    const [card, setCard] = useState("0940");
    return (
      <div
        role="radiogroup"
        aria-label="Pay with"
        style={{ display: "flex", flexDirection: "column", gap: 12, width: 380 }}
      >
        {CARDS.map((x) => (
          <WizPaymentMethod
            key={x.last4}
            {...x}
            name="pay-with"
            checked={card === x.last4}
            onChange={() => setCard(x.last4)}
          />
        ))}
      </div>
    );
  },
};

/** Read-only: which card an order was charged to. No radio, nothing to pick. */
export const ChargedTo: Story = {
  render: () => <WizPaymentMethod last4="0940" brand="visa" style={{ width: 380 }} />,
};
