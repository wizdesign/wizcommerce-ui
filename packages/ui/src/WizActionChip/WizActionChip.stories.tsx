import type { Meta, StoryObj } from "@storybook/react";
import { WizTooltip } from "../WizTooltip";
import { WizActionChip } from "./WizActionChip";

const meta: Meta<typeof WizActionChip> = {
  title: "Atoms/WizActionChip",
  component: WizActionChip,
  args: { action: "view-similar", size: "sm", selected: false },
};
export default meta;

export const Playground: StoryObj<typeof WizActionChip> = {};

/** On a product line: the chips open panels; icon-only chips get a tooltip with their label. */
export const OnAProduct: StoryObj<typeof WizActionChip> = {
  render: () => (
    <div style={{ display: "flex", gap: 8 }}>
      <WizActionChip action="variants" trailingIcon selected />
      <WizActionChip action="view-similar" />
      <WizTooltip text="Add note" asLabel>
        <WizActionChip action="add-note" iconOnly />
      </WizTooltip>
    </div>
  ),
};
