import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizBadge } from "./WizBadge";
import { choose, iconChoice, pick } from "../_story/controls";

const meta: Meta<typeof WizBadge> = {
  title: "Atoms/WizBadge",
  component: WizBadge,
  argTypes: {
    icon: iconChoice,
    label: pick(["Delivered", "Pending", "Cancelled", "Partially paid", "Label"]),
    infoTooltip: choose({
      "(none)": undefined,
      "$400 of $1,153.50 received": "$400 of $1,153.50 received",
      "Awaiting carrier pickup": "Awaiting carrier pickup",
    }),
  },
  args: { label: "Delivered", type: "filled", color: "green", size: "sm" },
};
export default meta;

export const Playground: StoryObj<typeof WizBadge> = {};

/** The info icon opens a tooltip; the whole badge is the focusable anchor (Tab to it). */
export const WithInfoTooltip: StoryObj<typeof WizBadge> = {
  args: {
    label: "Partially paid",
    color: "yellow",
    type: "filled-indicator",
    infoTooltip: "$400 of $1,153.50 received",
  },
  parameters: { layout: "centered" },
};

export const AllColours: StoryObj<typeof WizBadge> = {
  render: (args) => (
    <div style={{ display: "grid", gap: 8 }}>
      {(["filled", "filled-indicator", "outlined", "inline"] as const).map((type) => (
        <div key={type} style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {(["green", "red", "yellow", "blue", "purple", "orange", "neutral"] as const).map(
            (color) => (
              <WizBadge key={color} {...args} type={type} color={color} label={color} />
            ),
          )}
        </div>
      ))}
    </div>
  ),
};
