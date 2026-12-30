import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizAgentStatusBanner } from "./WizAgentStatusBanner";

const meta: Meta<typeof WizAgentStatusBanner> = {
  title: "Molecules/WizAgentStatusBanner",
  component: WizAgentStatusBanner,
  args: {
    state: "success",
    platform: "web",
    title: "Agent is managing this conversation — awaiting Sanya’s response to Email 2",
    body: "Will auto-follow-up Nov 19 if no reply · Strategy: value-led follow-up applied",
  },
  decorators: [(S) => <div style={{ width: 640 }}>{S()}</div>],
};
export default meta;

type Story = StoryObj<typeof WizAgentStatusBanner>;

export const Playground: Story = {};

/** Warning: paused or partly done. */
export const Warning: Story = {
  args: {
    state: "warning",
    title: "Agent paused: daily send limit reached",
    body: "Sending resumes tomorrow at 9:00. You can still reply yourself.",
  },
};

/** Error: blocked. Give it a way out with an action that names the outcome. */
export const ErrorWithAction: Story = {
  args: {
    state: "error",
    title: "Agent disabled for this prospect. You’re composing directly.",
    body: "Turn the agent back on from the prospect’s settings to let it follow up.",
    action: { label: "Turn on agent", onClick: () => {} },
  },
};

/** Show body off: the title says it all. */
export const TitleOnly: Story = { args: { body: undefined } };

/** Mobile: 343 px; the text wraps and the action moves under it. */
export const Mobile: Story = {
  args: {
    ...ErrorWithAction.args,
    platform: "mobile",
  },
  decorators: [(S) => <div style={{ width: 343 }}>{S()}</div>],
};

/** Update in place: the same status region changes its text, so it's announced once. */
export const UpdateInPlace: Story = {
  render: function UpdateInPlace(args) {
    const [paused, setPaused] = useState(false);
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <WizAgentStatusBanner
          {...args}
          state={paused ? "warning" : "success"}
          title={
            paused
              ? "Agent paused: daily send limit reached"
              : "Agent is managing this conversation"
          }
          body={
            paused
              ? "Sending resumes tomorrow at 9:00. You can still reply yourself."
              : "Will auto-follow-up Nov 19 if no reply."
          }
        />
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          style={{ width: "fit-content" }}
        >
          {paused ? "Resume" : "Pause"} agent
        </button>
      </div>
    );
  },
};
