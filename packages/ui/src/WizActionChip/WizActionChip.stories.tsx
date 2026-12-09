import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizTooltip } from "../WizTooltip";
import { WizActionChip } from "./WizActionChip";
import { choose } from "../_story/controls";

const meta: Meta<typeof WizActionChip> = {
  title: "Atoms/WizActionChip",
  component: WizActionChip,
  argTypes: {
    label: choose({
      "(default for the action)": undefined,
      "View similar": "View similar",
      "Add note": "Add note",
      "3 variants": "3 variants",
      "12 variants": "12 variants",
    }),
  },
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
