import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizButton } from "../WizButton";
import { WizStepper } from "./WizStepper";

const meta: Meta<typeof WizStepper> = {
  title: "Molecules/WizStepper",
  component: WizStepper,
  args: {
    label: "Checkout",
    steps: ["Details", "Instructions", "Review", "Preview"],
    current: 2,
  },
  argTypes: { current: { control: { type: "number", min: 1, max: 4 } } },
};
export default meta;

type Story = StoryObj<typeof WizStepper>;

export const Playground: Story = {};

/** Two steps: the shortest flow Figma draws. */
export const TwoSteps: Story = {
  args: { steps: ["Card Details", "Address"], current: 2 },
};

/** Three steps: Figma's four-step frame with Step 4 turned off. */
export const ThreeSteps: Story = {
  args: { steps: ["Details", "Review", "Preview"], current: 1 },
};

/** Every position of a four-step flow, first to last. */
export const AllPositions: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 24 }}>
      {[1, 2, 3, 4].map((n) => (
        <WizStepper key={n} {...args} current={n} />
      ))}
    </div>
  ),
};

/** Stretched to a container: the dividers share the extra width; labels never wrap. */
export const FullWidth: Story = {
  args: { style: { width: 800 } },
};

/** Driven by the flow: Back / Next move the current step. */
export const InAFlow: Story = {
  render: function Render(args) {
    const [at, setAt] = useState(1);
    const n = args.steps.length;
    return (
      <div style={{ display: "grid", gap: 24, justifyItems: "start" }}>
        <WizStepper {...args} current={at} />
        <div style={{ display: "flex", gap: 8 }}>
          <WizButton
            label="Back"
            variant="secondary"
            disabled={at === 1}
            onClick={() => setAt((v) => Math.max(1, v - 1))}
          />
          <WizButton
            label={at === n ? "Place order" : "Next"}
            disabled={at === n}
            onClick={() => setAt((v) => Math.min(n, v + 1))}
          />
        </div>
      </div>
    );
  },
};
