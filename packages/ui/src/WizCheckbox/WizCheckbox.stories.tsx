import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizCheckbox } from "./WizCheckbox";
import { choose } from "../_story/controls";

const meta: Meta<typeof WizCheckbox> = {
  title: "Atoms/WizCheckbox",
  component: WizCheckbox,
  argTypes: {
    label: choose({
      "In stock only": "In stock only",
      "Free shipping": "Free shipping",
      Label: "Label",
      "(no label: needs aria-label)": undefined,
    }),
  },

  args: { label: "In stock only", color: "orange" },
};
export default meta;

export const Playground: StoryObj<typeof WizCheckbox> = {};

/** A filter group with a "select all" that goes indeterminate. */
export const SelectAll: StoryObj<typeof WizCheckbox> = {
  render: function SelectAll() {
    const options = ["Lighting", "Furniture", "Decor"];
    const [on, setOn] = useState<string[]>(["Lighting"]);
    const all = on.length === options.length;
    return (
      <fieldset style={{ border: 0, padding: 0, display: "grid", gap: 4 }}>
        <legend>Category</legend>
        <WizCheckbox
          label="All categories"
          checked={all}
          indeterminate={on.length > 0 && !all}
          onCheckedChange={(v) => setOn(v ? options : [])}
        />
        {options.map((o) => (
          <WizCheckbox
            key={o}
            label={o}
            checked={on.includes(o)}
            onCheckedChange={(v) => setOn(v ? [...on, o] : on.filter((x) => x !== o))}
          />
        ))}
      </fieldset>
    );
  },
};
