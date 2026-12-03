import type { Meta, StoryObj } from "@storybook/react";
import { WizIcon } from "../icons";
import { WizTooltip } from "./WizTooltip";

const meta: Meta<typeof WizTooltip> = {
  title: "Atoms/WizTooltip",
  component: WizTooltip,
  args: { text: "Tax is calculated at checkout", size: "sm", placement: "top", asLabel: false },
  parameters: { layout: "centered" },
  render: (args) => (
    <div style={{ padding: 64 }}>
      <WizTooltip {...args}>
        <button type="button" style={{ display: "inline-flex", padding: 4 }}>
          <WizIcon name="info-circle" />
          {args.asLabel ? null : <span>Tax</span>}
        </button>
      </WizTooltip>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizTooltip> = {};
export const Open: StoryObj<typeof WizTooltip> = { args: { open: true, size: "md" } };
export const IconOnlyLabel: StoryObj<typeof WizTooltip> = {
  name: "Names an icon-only button",
  args: { asLabel: true, text: "More info" },
};
