import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { WizModeSwitch } from "./WizModeSwitch";

const meta: Meta<typeof WizModeSwitch> = {
  title: "Atoms/WizModeSwitch",
  component: WizModeSwitch,
  args: { checked: false, styleVariant: "filled" },
};
export default meta;

export const Playground: StoryObj<typeof WizModeSwitch> = {};

/** Flips the mode and announces it politely, as the doc asks. */
export const Interactive: StoryObj<typeof WizModeSwitch> = {
  render: function Interactive(args) {
    const [select, setSelect] = useState(false);
    return (
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <WizModeSwitch {...args} checked={select} onCheckedChange={setSelect} />
        <span role="status">{select ? "Select mode on" : "Order mode on"}</span>
      </div>
    );
  },
};
