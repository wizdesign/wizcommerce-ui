import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizKeyValueRow } from "../WizKeyValueRow";
import { WizCardBrand } from "./WizCardBrand";
import { pick } from "../_story/controls";

const meta: Meta<typeof WizCardBrand> = {
  title: "Atoms/WizCardBrand",
  component: WizCardBrand,
  argTypes: { label: pick(["AMEX", "Discover", "Diners Club", "JCB"]) },
  args: { brand: "visa", label: "AMEX" },
};
export default meta;

export const Playground: StoryObj<typeof WizCardBrand> = {};

/** In a payment summary: the mark next to the last four digits. */
export const InPaymentDetails: StoryObj<typeof WizCardBrand> = {
  render: () => (
    <dl style={{ margin: 0, width: 360 }}>
      <WizKeyValueRow
        label="Card"
        value={
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <WizCardBrand brand="visa" /> •••• 4242
          </span>
        }
      />
      <WizKeyValueRow
        label="Backup card"
        value={
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <WizCardBrand brand="other" label="AMEX" /> •••• 1005
          </span>
        }
      />
    </dl>
  ),
};
