import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizGraphLines } from "./WizGraphLines";

const meta: Meta<typeof WizGraphLines> = {
  title: "Atoms/WizGraphLines",
  component: WizGraphLines,
  args: { trend: "up", tone: "positive" },
  render: (args) => (
    <div style={{ display: "grid", gap: 4, width: 160 }}>
      <span>Revenue</span>
      <strong style={{ fontSize: 24 }}>$84.2k</strong>
      <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <WizGraphLines {...args} /> +12.4%
      </span>
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizGraphLines> = {};
