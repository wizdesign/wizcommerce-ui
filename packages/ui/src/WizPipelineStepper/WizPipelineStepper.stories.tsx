import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizPipelineStepper } from "./WizPipelineStepper";

const STAGES = ["Lead", "Qualified", "Sampling", "Proposal", "Negotiation", "Won", "Delivered"];

const meta: Meta<typeof WizPipelineStepper> = {
  title: "Molecules/WizPipelineStepper",
  component: WizPipelineStepper,
  args: { stages: STAGES, current: 4, outcome: "open", size: "default" },
  argTypes: { current: { control: { type: "number", min: 1, max: 7 } } },
  decorators: [
    (Story, { parameters }) => (
      <div style={{ width: (parameters.width as number | undefined) ?? 440 }}>{Story()}</div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof WizPipelineStepper>;

export const Playground: Story = {};

/** Linear: the deal walked every stage. Won turns the label success. */
export const LinearWon: Story = { args: { current: 6, outcome: "won" } };

/** Stage Skip: the deal jumped from Lead to Won. Skipped stages stay visible as small dots. */
export const StageSkip: Story = {
  args: { current: 6, skipped: [2, 3, 4, 5], outcome: "won" },
};

/** A five-stage pipeline: trim from the end. */
export const FiveStages: Story = {
  args: { stages: ["Lead", "Qualified", "Proposal", "Negotiation", "Won"], current: 3 },
};

/** Compact, for feed cards: no visible label, 16 px stages. */
export const Compact: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 24 }}>
      <WizPipelineStepper {...args} size="compact" current={4} />
      <WizPipelineStepper {...args} size="compact" current={7} outcome="won" />
      <WizPipelineStepper {...args} size="compact" current={3} outcome="lost" />
    </div>
  ),
};

/** Stretched wide: the connectors share the extra space. */
export const Wide: Story = {
  args: { current: 5, skipped: [3] },
  parameters: { width: 800 },
};

/** A long stage name from a customer's CRM wraps, centred, inside a 320 px card. */
export const LongStageName: Story = {
  args: {
    stages: [
      "Lead",
      "Qualified",
      "Waiting on regional buying committee approval",
      "Proposal",
      "Won",
    ],
    current: 3,
  },
  parameters: { width: 320 },
};
