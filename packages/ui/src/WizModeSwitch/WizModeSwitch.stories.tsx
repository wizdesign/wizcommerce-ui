import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizModeSwitch } from "./WizModeSwitch";
import { pick } from "../_story/controls";

const meta: Meta<typeof WizModeSwitch> = {
  title: "Atoms/WizModeSwitch",
  component: WizModeSwitch,
  argTypes: {
    orderLabel: pick(["Order Mode", "Order"]),
    selectLabel: pick(["Select Mode", "Select"]),
  },
  args: {
    checked: false,
    styleVariant: "filled",
    orderLabel: "Order Mode",
    selectLabel: "Select Mode",
  },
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
