import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizKeyValueRow } from "../WizKeyValueRow";
import { WizDivider } from "./WizDivider";

const meta: Meta<typeof WizDivider> = {
  title: "Atoms/WizDivider",
  component: WizDivider,
  args: { orientation: "horizontal", decorative: true },
};
export default meta;

export const Playground: StoryObj<typeof WizDivider> = {
  render: (args) => (
    <div
      style={{
        width: 320,
        height: args.orientation === "vertical" ? 40 : "auto",
        display: "flex",
        flexDirection: args.orientation === "vertical" ? "row" : "column",
        gap: 12,
      }}
    >
      <span>Subtotal</span>
      <WizDivider {...args} />
      <span>Total</span>
    </div>
  ),
};

/** As in the doc: one divider between groups, none between rows of a group. */
export const BetweenGroups: StoryObj<typeof WizDivider> = {
  render: () => (
    <dl style={{ margin: 0, width: 360 }}>
      <WizKeyValueRow label="Preston flush mount × 2" value="$544.00" />
      <WizKeyValueRow label="Arden table lamp" value="$148.50" />
      <WizKeyValueRow label="Calder sconce pair" value="$389.00" />
      <WizDivider />
      <WizKeyValueRow label="Subtotal" value="$1,081.50" />
      <WizKeyValueRow label="Freight" value="$72.00" />
      <WizDivider />
      <WizKeyValueRow label="Total" value="$1,153.50" />
    </dl>
  ),
};
