import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizCategoryPill } from "./WizCategoryPill";
import { pick } from "../_story/controls";

const meta: Meta<typeof WizCategoryPill> = {
  title: "Atoms/WizCategoryPill",
  component: WizCategoryPill,
  argTypes: {
    label: pick(["Bath Vanity Light", "Pendants", "Chandeliers", "Flush mounts"]),
    count: pick(["(30,269)", "(1,204)", "(18)"]),
  },
  args: {
    label: "Bath Vanity Light",
    count: "(30,269)",
    showCount: true,
    shape: "round",
    color: "white",
    selected: false,
  },
};
export default meta;

export const Playground: StoryObj<typeof WizCategoryPill> = {};

/** Several choices: each pill toggles (aria-pressed). */
export const MultiSelect: StoryObj<typeof WizCategoryPill> = {
  render: function MultiSelect() {
    const [on, setOn] = useState<string[]>(["Pendants"]);
    return (
      <div style={{ display: "flex", gap: 8 }}>
        {["Pendants", "Chandeliers", "Sconces", "Flush mounts"].map((l) => (
          <WizCategoryPill
            key={l}
            label={l}
            selected={on.includes(l)}
            onClick={() => setOn(on.includes(l) ? on.filter((x) => x !== l) : [...on, l])}
          />
        ))}
      </div>
    );
  },
};

/** Applied filters: a list; only the remove (×) buttons are controls. */
export const AppliedFilters: StoryObj<typeof WizCategoryPill> = {
  render: function AppliedFilters() {
    const [items, setItems] = useState(["Brass", "Under $200", "In stock"]);
    return (
      <ul style={{ display: "flex", gap: 8, listStyle: "none", padding: 0 }}>
        {items.map((l) => (
          <li key={l}>
            <WizCategoryPill
              label={l}
              shape="square"
              onRemove={() => setItems(items.filter((x) => x !== l))}
            />
          </li>
        ))}
      </ul>
    );
  },
};
