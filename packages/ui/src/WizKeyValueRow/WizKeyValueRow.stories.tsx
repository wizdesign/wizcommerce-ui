import type { Meta, StoryObj } from "@storybook/react";
import { WizKeyValueRow } from "./WizKeyValueRow";

const meta: Meta<typeof WizKeyValueRow> = {
  title: "Atoms/WizKeyValueRow",
  component: WizKeyValueRow,
  argTypes: { label: { control: "text" }, value: { control: "text" } },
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
