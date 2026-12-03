import type { Meta, StoryObj } from "@storybook/react";
import { WizDivider } from "./WizDivider";

const meta: Meta<typeof WizDivider> = {
  title: "Atoms/WizDivider",
  component: WizDivider,
  args: { orientation: "horizontal", decorative: true },
  render: (args) => (
    <div
      style={{
        display: "flex",
        flexDirection: args.orientation === "vertical" ? "row" : "column",
        gap: 12,
        width: 320,
        height: args.orientation === "vertical" ? 40 : "auto",
      }}
    >
      <span>Subtotal</span>
      <WizDivider {...args} />
      <span>Total</span>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizDivider> = {};
