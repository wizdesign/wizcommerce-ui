import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizSizePill } from "./WizSizePill";
import { hidden, pick } from "../_story/controls";

// Each size read in words, as the doc asks (labels like 8′ × 10′ read badly aloud).
const SPOKEN: Record<string, string> = {
  "8′ × 10′": "8 by 10 feet",
  "5′ × 8′": "5 by 8 feet",
  "9′ × 12′": "9 by 12 feet",
  "23′ × 23′": "23 by 23 feet",
};

const meta: Meta<typeof WizSizePill> = {
  title: "Atoms/WizSizePill",
  component: WizSizePill,
  argTypes: { label: pick(Object.keys(SPOKEN)), "aria-label": hidden },
  render: (args) => <WizSizePill {...args} aria-label={SPOKEN[args.label]} />,

  args: {
    label: "8′ × 10′",
    "aria-label": "8 by 10 feet",
    selected: false,
    unavailable: false,
  },
};
export default meta;

export const Playground: StoryObj<typeof WizSizePill> = {};

/** A size picker: a radiogroup; the sold-out size is announced as such. */
export const SizeGroup: StoryObj<typeof WizSizePill> = {
  render: function SizeGroup() {
    const sizes = [
      ["5′ × 8′", "5 by 8 feet"],
      ["8′ × 10′", "8 by 10 feet"],
      ["9′ × 12′", "9 by 12 feet"],
    ] as const;
    const [pick, setPick] = useState("8′ × 10′");
    return (
      <div role="radiogroup" aria-label="Size" style={{ display: "flex", gap: 8 }}>
        {sizes.map(([l, name], i) => (
          <WizSizePill
            key={l}
            label={l}
            aria-label={name}
            selected={pick === l}
            unavailable={i === 2}
            onClick={() => i !== 2 && setPick(l)}
          />
        ))}
      </div>
    );
  },
};
