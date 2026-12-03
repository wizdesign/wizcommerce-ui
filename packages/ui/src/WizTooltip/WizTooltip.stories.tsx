import type { Meta, StoryObj } from "@storybook/react";
import { WizIcon } from "../icons";
import { WizBadge } from "../WizBadge";
import { WizTooltip } from "./WizTooltip";

const meta: Meta<typeof WizTooltip> = {
  title: "Atoms/WizTooltip",
  component: WizTooltip,
  args: { text: "$400 of $1,153.50 received", size: "sm", placement: "top", asLabel: false },
  parameters: { layout: "centered" },
  // As in the WizBadge doc: the badge with an info icon is the tooltip's focusable anchor.
  render: (args) => (
    <div style={{ padding: 64 }}>
      <WizTooltip {...args}>
        <WizBadge
          label="Partially paid"
          type="filled-indicator"
          color="yellow"
          showInfoIcon
          tabIndex={0}
        />
      </WizTooltip>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizTooltip> = {};
export const Open: StoryObj<typeof WizTooltip> = { args: { open: true, size: "md" } };

/** Names an icon-only control. (Switches to WizButton icon-only once WizButton is built.) */
export const IconOnlyLabel: StoryObj<typeof WizTooltip> = {
  name: "Names an icon-only button",
  args: { asLabel: true, text: "Order details" },
  render: (args) => (
    <div style={{ padding: 64 }}>
      <WizTooltip {...args}>
        <button type="button" style={{ display: "inline-flex", padding: 4 }}>
          <WizIcon name="info-circle" />
        </button>
      </WizTooltip>
    </div>
  ),
};
