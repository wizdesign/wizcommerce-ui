import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizButton } from "../WizButton";
import { WizBadge } from "../WizBadge";
import { WizTooltip } from "./WizTooltip";
import { pick } from "../_story/controls";
import { MoreActionsIcon } from "@wiz-design/icons";

const meta: Meta<typeof WizTooltip> = {
  title: "Atoms/WizTooltip",
  component: WizTooltip,
  argTypes: {
    text: pick([
      "$400 of $1,153.50 received",
      "Tax is calculated at checkout",
      "This is a tooltip",
      "A longer hint that wraps onto a second line once it reaches the tooltip's maximum width",
    ]),
    delay: pick([0, 200, 500, 1000]),
  },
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

/** Names an icon-only WizButton: the tooltip is its accessible name, read once. */
export const IconOnlyLabel: StoryObj<typeof WizTooltip> = {
  name: "Names an icon-only button",
  args: { asLabel: true, text: "More actions" },
  render: (args) => (
    <div style={{ padding: 64 }}>
      <WizTooltip {...args}>
        <WizButton variant="secondary" size="md" iconOnly iconLeft={MoreActionsIcon} />
      </WizTooltip>
    </div>
  ),
};
