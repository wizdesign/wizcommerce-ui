import type { Meta, StoryObj } from "@storybook/react";
import { WizStatusIcon } from "./WizStatusIcon";

const LABEL = { loading: "Syncing", success: "Synced", error: "Sync failed" } as const;

const meta: Meta<typeof WizStatusIcon> = {
  title: "Atoms/WizStatusIcon",
  component: WizStatusIcon,
  args: { state: "success" },
  render: (args) => (
    <span role="status" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <WizStatusIcon {...args} />
      {LABEL[args.state ?? "success"]}
    </span>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizStatusIcon> = {};
