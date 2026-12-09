import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizKeyValueRow } from "../WizKeyValueRow";
import { WizStatusIcon } from "./WizStatusIcon";
import { choose } from "../_story/controls";

const LABEL = { loading: "Syncing", success: "Synced", error: "Sync failed" } as const;

const meta: Meta<typeof WizStatusIcon> = {
  title: "Atoms/WizStatusIcon",
  component: WizStatusIcon,
  argTypes: {
    label: choose({
      "(none: a visible label is next to it)": undefined,
      "Sync failed": "Sync failed",
      Synced: "Synced",
      Syncing: "Syncing",
    }),
  },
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
