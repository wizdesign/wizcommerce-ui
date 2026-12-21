import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SearchIcon } from "@wizdesign/icons/SearchIcon";
import { EyeIcon } from "@wizdesign/icons/EyeIcon";
import { WizInput } from "./WizInput";
import { choose } from "../_story/controls";

const meta: Meta<typeof WizInput> = {
  title: "Molecules/WizInput",
  component: WizInput,
  argTypes: {
    iconLeft: choose({ None: undefined, Search: SearchIcon }),
    iconRight: choose({ None: undefined, Eye: EyeIcon }),
  },
  args: {
    label: "Company",
    placeholder: "Enter company name",
    helperText: "Shown on invoices",
    variant: "outlined",
    size: "md",
    labelPlacement: "above",
  },
  decorators: [(Story) => <div style={{ width: 280 }}>{Story()}</div>],
};
export default meta;

export const Playground: StoryObj<typeof WizInput> = {};

/** An error says what is wrong and how to fix it, in the helper text. */
export const Validation: StoryObj<typeof WizInput> = {
  render: function Validation() {
    const [zip, setZip] = useState("9410");
    const bad = !/^\d{5}$/.test(zip);
    return (
      <WizInput
        label="ZIP code"
        size="md"
        required
        inputMode="numeric"
        value={zip}
        onValueChange={setZip}
        error={bad}
        helperText={bad ? "Enter a 5-digit ZIP code" : "Use 5 digits"}
      />
    );
  },
};

/** Inline labels for compact filter rows. */
export const Inline: StoryObj<typeof WizInput> = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      <WizInput label="City" labelPlacement="inline" defaultValue="Springfield" />
      <WizInput
        label="City"
        labelPlacement="inline"
        variant="filled"
        defaultValue="Springfield"
      />
    </div>
  ),
};

/** Read only stays focusable and is submitted; Disabled is neither. */
export const ReadOnlyAndDisabled: StoryObj<typeof WizInput> = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      <WizInput label="Account number" size="md" readOnly defaultValue="ACC-20931" />
      <WizInput label="Account number" size="md" disabled defaultValue="ACC-20931" />
    </div>
  ),
};
