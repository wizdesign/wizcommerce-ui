import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizTreeNode } from "./WizTreeNode";
import { choose, pick } from "../_story/controls";

const meta: Meta<typeof WizTreeNode> = {
  title: "Atoms/WizTreeNode",
  component: WizTreeNode,
  argTypes: {
    label: pick(["Gifts", "Candles", "A very long category name that truncates"]),
    count: pick(["(1)", "(12)", "(1,204)"]),
    checked: choose({ Unchecked: false, Checked: true, "Mixed (some children)": "mixed" }),
  },

  args: {
    label: "Gifts",
    count: "(1)",
    depth: 0,
    hasChildren: true,
    expanded: false,
    checked: false,
  },
  render: (args) => (
    <div role="tree" aria-label="Category" style={{ width: 224 }}>
      <WizTreeNode {...args} />
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizTreeNode> = {};

/** A small tree: Right/Left open and close, Space checks, and a parent goes "mixed". */
export const Tree: StoryObj<typeof WizTreeNode> = {
  render: function Tree() {
    const kids = ["Candles", "Gift cards"];
    const [open, setOpen] = useState(true);
    const [on, setOn] = useState<string[]>(["Candles"]);
    const all = on.length === kids.length;
    return (
      <div role="tree" aria-label="Category" style={{ width: 224 }}>
        <WizTreeNode
          label="Gifts"
          count="(12)"
          hasChildren
          expanded={open}
          onToggle={setOpen}
          checked={all ? true : on.length ? "mixed" : false}
          onCheckedChange={(v) => setOn(v ? kids : [])}
        />
        {open ? (
          <div role="group">
            {kids.map((k) => (
              <WizTreeNode
                key={k}
                label={k}
                count="(6)"
                depth={1}
                checked={on.includes(k)}
                onCheckedChange={(v) => setOn(v ? [...on, k] : on.filter((x) => x !== k))}
              />
            ))}
          </div>
        ) : null}
      </div>
    );
  },
};
