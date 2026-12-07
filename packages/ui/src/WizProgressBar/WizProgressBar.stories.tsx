import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizProgressBar } from "./WizProgressBar";

const meta: Meta<typeof WizProgressBar> = {
  title: "Atoms/WizProgressBar",
  component: WizProgressBar,
  args: { value: 64, variant: "default", size: "lg" },
  argTypes: { value: { control: { type: "range", min: 0, max: 100 } } },
  render: (args) => (
    <div style={{ width: 320, display: "grid", gap: 8 }}>
      <span id="import-label">Importing products</span>
      <WizProgressBar {...args} aria-labelledby="import-label" />
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizProgressBar> = {};
