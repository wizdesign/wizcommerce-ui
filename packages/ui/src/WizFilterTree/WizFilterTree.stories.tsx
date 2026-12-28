import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizFilterTree } from "./WizFilterTree";
import type { WizFilterTreeItem } from "./WizFilterTree.types";

const categories: WizFilterTreeItem[] = [
  {
    id: "gifts",
    label: "Gifts",
    count: 12,
    children: [
      {
        id: "beauty",
        label: "Beauty & Wellness",
        count: 4,
        children: [
          { id: "lip-balm", label: "Lip Balm", count: 1 },
          { id: "hand-cream", label: "Hand Cream", count: 3 },
        ],
      },
      { id: "candles", label: "Candles", count: 8 },
    ],
  },
  { id: "home-decor", label: "Home Decor", count: 30 },
  { id: "gift-cards", label: "Gift Cards", count: 2 },
];

const meta: Meta<typeof WizFilterTree> = {
  title: "Molecules/WizFilterTree",
  component: WizFilterTree,
  argTypes: { items: { control: false }, checked: { control: false } },
  args: { label: "Category", items: categories, showCount: true },
  render: (args) => (
    <div style={{ width: 256 }}>
      <WizFilterTree {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof WizFilterTree>;

/** Tab into the tree, then Up/Down, Right/Left, Home/End and Space. Click a name to tick it. */
export const Playground: Story = {};

/**
 * Lip Balm starts ticked, so its branch opens and both parents show the dash. Tick Hand Cream too
 * and Beauty & Wellness becomes ticked; tick Gifts to take every leaf under it.
 */
export const Controlled: Story = {
  render: function Controlled(args) {
    const [checked, setChecked] = useState(["lip-balm"]);
    return (
      <div style={{ width: 256 }}>
        <WizFilterTree {...args} checked={checked} onCheckedChange={setChecked} />
        <p style={{ font: "12px/16px sans-serif", padding: "0 16px" }}>
          Ticked: {checked.join(", ") || "nothing"}
        </p>
      </div>
    );
  },
};

/** A disabled row can't be ticked, and ticking its parent leaves it alone. */
export const DisabledRow: Story = {
  args: {
    defaultExpanded: ["gifts"],
    items: [
      {
        id: "gifts",
        label: "Gifts",
        count: 9,
        children: [
          { id: "candles", label: "Candles", count: 8 },
          { id: "seasonal", label: "Seasonal (out of stock)", count: 0, disabled: true },
          { id: "cards", label: "Gift Cards", count: 1 },
        ],
      },
    ],
  },
};

/** Long names truncate with "…"; the count stays at the right edge. */
export const LongNames: Story = {
  args: {
    defaultExpanded: ["gifts", "beauty"],
    items: [
      {
        id: "gifts",
        label: "Gifts, Hampers and Seasonal Collections",
        count: 1204,
        children: [
          {
            id: "beauty",
            label: "Beauty, Wellness & Personal Care",
            count: 96,
            children: [
              { id: "balm", label: "Organic shea butter lip balm with SPF 15", count: 4 },
            ],
          },
        ],
      },
    ],
  },
};
