import type { Meta, StoryObj } from "@storybook/react-vite";
import { pick } from "../_story/controls";
import { WizStatTile, WizStatTileGroup } from "./WizStatTile";

const meta: Meta<typeof WizStatTile> = {
  title: "Molecules/WizStatTile",
  component: WizStatTile,
  argTypes: { status: pick(["success", "warning", "error"]) },
  args: { label: "Completed", value: 39, status: "success" },
  render: (args) => <WizStatTile {...args} style={{ width: 118 }} />,
};
export default meta;
type Story = StoryObj<typeof WizStatTile>;

export const Playground: Story = {};

/**
 * Tiles above the orders list, in a list labelled "Orders by status". Screen readers hear
 * "Orders by status, list, 3 items" and then "Completed, 39".
 */
export const OrdersByStatus: Story = {
  render: () => (
    <WizStatTileGroup label="Orders by status" style={{ width: 420 }}>
      <WizStatTile label="Completed" value={39} status="success" />
      <WizStatTile label="Open" value={5} status="warning" />
      <WizStatTile label="Overdue" value={52} status="error" />
    </WizStatTileGroup>
  ),
};

/** Long labels end in "…" (the full text is in the tooltip); the value never truncates. */
export const LongLabel: Story = {
  render: () => (
    <WizStatTileGroup label="Payments by status" style={{ width: 420 }}>
      <WizStatTile label="Paid" value={128} status="success" />
      <WizStatTile label="Awaiting payment confirmation" value={14} status="warning" />
      <WizStatTile label="Overdue" value="1,284" status="error" />
    </WizStatTileGroup>
  ),
};
