import type { Meta, StoryObj } from "@storybook/react";
import { WizUsageMeter } from "./WizUsageMeter";

const meta: Meta<typeof WizUsageMeter> = {
  title: "Atoms/WizUsageMeter",
  component: WizUsageMeter,
  args: { used: 6480, plan: 6000, cap: 7200, paused: false },
  render: (args) => (
    <section style={{ width: 480, display: "grid", gap: 12 }}>
      <h3 id="credits-title" style={{ margin: 0 }}>
        WizPilot credits
      </h3>
      <WizUsageMeter {...args} aria-labelledby="credits-title" />
    </section>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizUsageMeter> = {};
export const OnTrack: StoryObj<typeof WizUsageMeter> = { args: { used: 2770 } };
export const Paused: StoryObj<typeof WizUsageMeter> = { args: { used: 7200, paused: true } };
