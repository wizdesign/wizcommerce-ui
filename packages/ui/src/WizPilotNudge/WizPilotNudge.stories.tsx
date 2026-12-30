import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizButton } from "../WizButton";
import { WizPilotNudge } from "./WizPilotNudge";
import type { WizPilotNudgeProps } from "./WizPilotNudge.types";

const ask = (q: string) => () => console.info(`Open WizPilot with: ${q}`);
const prompts = (...labels: string[]) =>
  labels.map((label) => ({ label, onClick: ask(label) }));

const meta: Meta<typeof WizPilotNudge> = {
  title: "Molecules/WizPilotNudge",
  component: WizPilotNudge,
  args: {
    type: "insight",
    title: "Want me to analyse sales for this?",
    body: "I can help you find insights for the product.",
    prompts: prompts(
      "Who ordered this and how often",
      "What’s bought with it?",
      "Open orders holding this SKU",
    ),
    onDismiss: () => {},
  },
  argTypes: {
    type: { control: "select", options: ["insight", "friction", "query-strip", "suggestions"] },
    device: { control: "inline-radio", options: ["web", "mobile"] },
  },
};
export default meta;

type Story = StoryObj<typeof WizPilotNudge>;

export const Insight: Story = {};

/** One offer after someone repeats an action. */
export const Friction: Story = {
  args: {
    type: "friction",
    title: "Four filter changes in a row — want me to just build the view?",
    body: "Tell me what you're looking for in a sentence.",
    prompts: prompts("Describe it"),
  },
  decorators: [(S) => <div style={{ maxWidth: 663 }}>{S()}</div>],
};

/** Common questions above a list. At 1200 px the last prompt is cut off and scrolls sideways. */
export const QueryStrip: Story = {
  args: {
    type: "query-strip",
    title: "WizPilot for Orders",
    body: undefined,
    onDismiss: undefined,
    prompts: prompts(
      "Which of these 142 orders are at risk of slipping?",
      "Group by ship",
      "Compare to last month",
      "Which customers are behind on payments?",
    ),
  },
  decorators: [(S) => <div style={{ maxWidth: 1200 }}>{S()}</div>],
};

export const QueryStripMobile: Story = {
  args: {
    type: "query-strip",
    device: "mobile",
    title: "WizPilot for Orders",
    body: "Based on the 142 orders here",
    onDismiss: undefined,
    prompts: prompts(
      "Which orders may slip?",
      "Group by ship",
      "Compare to last month",
      "Which customers are behind on payments?",
    ),
  },
  decorators: [(S) => <div style={{ width: 362 }}>{S()}</div>],
};

/** Starter prompts above the mobile keyboard or tab bar, under a Close tab. */
export const Suggestions: Story = {
  args: { type: "suggestions", body: undefined, onMenuClick: () => {} },
  decorators: [(S) => <div style={{ width: 402, paddingTop: 24 }}>{S()}</div>],
};

/** Dismissing removes it for the session; it never comes back on its own. */
function DismissibleDemo(args: WizPilotNudgeProps) {
  const [open, setOpen] = useState(true);
  return open ? (
    <WizPilotNudge {...args} onDismiss={() => setOpen(false)} />
  ) : (
    <WizButton
      variant="secondary"
      label="Show again (demo only)"
      onClick={() => setOpen(true)}
    />
  );
}

export const Dismissible: Story = { render: (args) => <DismissibleDemo {...args} /> };
