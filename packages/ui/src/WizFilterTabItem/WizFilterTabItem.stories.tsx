import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizFilterTabItem } from "./WizFilterTabItem";
import { pick, slider } from "../_story/controls";

const meta: Meta<typeof WizFilterTabItem> = {
  title: "Atoms/WizFilterTabItem",
  component: WizFilterTabItem,
  argTypes: {
    label: pick(["Quick Filters", "Category", "Price", "A very long filter group name"]),
    count: slider(0, 20),
  },
  args: { label: "Quick Filters", count: 1, selected: false },
  render: (args) => (
    <div role="tablist" aria-orientation="vertical" style={{ width: 200 }}>
      <WizFilterTabItem {...args} />
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizFilterTabItem> = {};

/** The filter panel's tab list. */
export const TabList: StoryObj<typeof WizFilterTabItem> = {
  render: function TabList() {
    const tabs = [
      ["Quick Filters", 1],
      ["Category", 3],
      ["Price", 0],
      ["Brand", 0],
    ] as const;
    const [sel, setSel] = useState("Category");
    return (
      <div
        role="tablist"
        aria-orientation="vertical"
        aria-label="Filters"
        style={{ width: 200 }}
      >
        {tabs.map(([l, n]) => (
          <WizFilterTabItem
            key={l}
            label={l}
            count={n}
            selected={sel === l}
            onClick={() => setSel(l)}
          />
        ))}
      </div>
    );
  },
};
