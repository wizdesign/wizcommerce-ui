import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizSwitch } from "./WizSwitch";

const meta: Meta<typeof WizSwitch> = {
  title: "Atoms/WizSwitch",
  component: WizSwitch,
  argTypes: {
    defaultChecked: {
      control: "boolean",
      description: "HTML defaultChecked: starts on (uncontrolled).",
      table: { type: { summary: "boolean" } },
    },
  },
  args: { size: "md", defaultChecked: true },
};
export default meta;

/** With a visible label tied to it. */
export const Playground: StoryObj<typeof WizSwitch> = {
  render: (args) => (
    <label style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
      <WizSwitch {...args} />
      Email the customer when the order ships
    </label>
  ),
};
