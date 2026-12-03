import type { Meta, StoryObj } from "@storybook/react";
import { WizKeyValueRow } from "../WizKeyValueRow";
import { WizStatusIcon } from "./WizStatusIcon";

const LABEL = { loading: "Syncing", success: "Synced", error: "Sync failed" } as const;

const meta: Meta<typeof WizStatusIcon> = {
  title: "Atoms/WizStatusIcon",
  component: WizStatusIcon,
  args: { state: "success" },
};
export default meta;

/** The icon with its text label in a status region, as the doc asks. */
export const Playground: StoryObj<typeof WizStatusIcon> = {
  render: (args) => (
    <dl style={{ margin: 0, width: 320 }}>
      <WizKeyValueRow
        label="Shopify catalog"
        value={
          <span role="status" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <WizStatusIcon {...args} />
            {LABEL[args.state ?? "success"]}
          </span>
        }
      />
    </dl>
  ),
};
