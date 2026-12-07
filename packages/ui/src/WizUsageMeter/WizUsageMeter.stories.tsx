import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizUsageMeter } from "./WizUsageMeter";
import { choose, hidden, slider } from "../_story/controls";

const meta: Meta<typeof WizUsageMeter> = {
  title: "Atoms/WizUsageMeter",
  component: WizUsageMeter,
  argTypes: {
    used: slider(0, 8000, 10),
    plan: slider(1000, 8000, 100),
    cap: slider(1000, 10000, 100),
    planLabel: choose({ "(from plan)": undefined, "6,000 plan": "6,000 plan" }),
    capLabel: choose({ "(from cap)": undefined, "7,200 overage cap": "7,200 overage cap" }),
    stateLabels: hidden,
    valueText: choose({
      "(automatic)": undefined,
      "Custom read-out": "Credits used: about 6,500 of 7,200",
    }),
  },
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
