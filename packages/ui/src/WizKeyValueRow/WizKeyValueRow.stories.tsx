import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizKeyValueRow } from "./WizKeyValueRow";
import { pick } from "../_story/controls";

const meta: Meta<typeof WizKeyValueRow> = {
  title: "Atoms/WizKeyValueRow",
  component: WizKeyValueRow,
  argTypes: {
    label: pick(["Payment terms", "Ship to", "Order date", "Property name"]),
    value: pick([
      "Net 30",
      "Hollis & Co., 418 Market Street, San Francisco, CA 94111",
      "18 Nov 2026",
      "Value",
    ]),
  },

  args: { label: "Payment terms", value: "Net 30" },
  render: (args) => (
    <dl style={{ margin: 0, width: 480 }}>
      <WizKeyValueRow {...args} />
      <WizKeyValueRow
        label="Ship to"
        value="Hollis & Co., 418 Market Street, San Francisco, CA 94111"
      />
    </dl>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizKeyValueRow> = {};
