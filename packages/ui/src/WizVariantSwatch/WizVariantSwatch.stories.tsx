import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizVariantSwatch } from "./WizVariantSwatch";
import { choose, pick } from "../_story/controls";

const meta: Meta<typeof WizVariantSwatch> = {
  title: "Atoms/WizVariantSwatch",
  component: WizVariantSwatch,
  argTypes: {
    label: pick(["Champagne", "Matte black", "Bronze", "Variant name"]),
    caption: pick(["In stock", "Label", "Ships in 2 weeks"]),
    src: choose({ "Sample photo": "/figma-assets/swatch.jpg", "(no photo)": undefined }),
    swatch: {
      control: { type: "color", presetColors: ["#d8c3a5", "#2b2b2b", "#8c6239", "#8a2fc8"] },
    },
  },
  args: {
    content: "image",
    label: "Champagne",
    src: "Sample photo",
    swatch: "#d8c3a5",
    size: "md",
    selected: false,
    unavailable: false,
    showLabel: true,
    caption: "In stock",
  },
  render: (args) => (
    <div role="radiogroup" aria-label="Finish">
      <WizVariantSwatch {...args} />
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizVariantSwatch> = {};

/** A finish picker: a radiogroup named by its heading; Bronze is sold out. */
export const FinishPicker: StoryObj<typeof WizVariantSwatch> = {
  render: function FinishPicker() {
    const finishes = [
      ["Champagne", "#d8c3a5"],
      ["Matte black", "#2b2b2b"],
      ["Bronze", "#8c6239"],
    ] as const;
    const [pick, setPick] = useState("Champagne");
    return (
      <div>
        <h3 id="finish" style={{ margin: "0 0 8px" }}>
          Finish: {pick}
        </h3>
        <div role="radiogroup" aria-labelledby="finish" style={{ display: "flex", gap: 12 }}>
          {finishes.map(([name, hex]) => (
            <WizVariantSwatch
              key={name}
              content="color"
              label={name}
              swatch={hex}
              selected={pick === name}
              unavailable={name === "Bronze"}
              onClick={() => setPick(name)}
            />
          ))}
        </div>
      </div>
    );
  },
};
