import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { pick } from "../_story/controls";
import { WizMetricChip, WizMetricChipGroup } from "./WizMetricChip";
import type { WizMetricChipTrend } from "./WizMetricChip.types";

const meta: Meta<typeof WizMetricChip> = {
  title: "Molecules/WizMetricChip",
  component: WizMetricChip,
  argTypes: { trend: pick(["up", "down", "neutral", "warning"]) },
  args: {
    label: "Gross revenue",
    value: "₹1.36M",
    change: "+12.4%",
    trend: "up",
    active: false,
  },
};
export default meta;
type Story = StoryObj<typeof WizMetricChip>;

export const Playground: Story = {};

const METRICS: {
  label: string;
  value: string;
  change: string;
  trend: WizMetricChipTrend;
}[] = [
  { label: "Booked revenue", value: "₹16.56M", change: "+12.4%", trend: "up" },
  { label: "Orders", value: "1,284", change: "−3.2%", trend: "down" },
  { label: "Average order value", value: "₹12,900", change: "0.0%", trend: "neutral" },
  { label: "Overdue invoices", value: "₹2.4M", change: "18 overdue", trend: "warning" },
];

function DataPanelRow() {
  const [active, setActive] = useState(0);
  return (
    <div style={{ width: 880 }}>
      <WizMetricChipGroup label="Sales metrics">
        {METRICS.map((m, i) => (
          <WizMetricChip
            key={m.label}
            {...m}
            active={i === active}
            id={`metric-${i}`}
            aria-controls="metric-panel"
            onClick={() => setActive(i)}
          />
        ))}
      </WizMetricChipGroup>
      <div
        id="metric-panel"
        role="tabpanel"
        aria-labelledby={`metric-${active}`}
        style={{ padding: 24, font: "14px/20px sans-serif" }}
      >
        Chart for {METRICS[active]?.label}
      </div>
    </div>
  );
}

/**
 * The switcher above a data panel. The chips are tabs in a list labelled "Sales metrics":
 * Tab stops on the active chip, Left/Right move and select. Screen readers hear
 * "Booked revenue, ₹16.56M, up 12.4%, tab, selected, 1 of 4".
 */
export const DataPanel: Story = { render: () => <DataPanelRow /> };

/** The four trends, side by side. */
export const Trends: Story = {
  render: () => (
    <WizMetricChipGroup label="Trends" style={{ width: 880 }}>
      {METRICS.map((m, i) => (
        <WizMetricChip key={m.label} {...m} active={i === 0} />
      ))}
    </WizMetricChipGroup>
  ),
};
