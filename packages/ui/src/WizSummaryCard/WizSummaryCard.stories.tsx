import type { Meta, StoryObj } from "@storybook/react-vite";
import { hidden, pick } from "../_story/controls";
import { WizSummaryCard } from "./WizSummaryCard";

const LEGEND = [
  { label: "Paid", value: "₹4.24M" },
  { label: "Outstanding", value: "₹202.4K" },
  { label: "Overdue", value: "12" },
];

const meta: Meta<typeof WizSummaryCard> = {
  title: "Molecules/WizSummaryCard",
  component: WizSummaryCard,
  argTypes: {
    badgeColor: pick(["neutral", "green", "red", "yellow", "blue", "purple", "orange"]),
    legend: hidden,
    valueLabel: hidden,
  },
  args: {
    title: "Outstanding balance",
    value: "₹202.4K",
    badge: "12 Overdue",
    badgeColor: "red",
    legend: LEGEND,
    footer: "312 confirmed · 14 unfulfilled",
  },
  render: (args) => <WizSummaryCard {...args} style={{ width: 379 }} />,
};
export default meta;
type Story = StoryObj<typeof WizSummaryCard>;

export const Playground: Story = {};

/**
 * A dashboard row: three cards the same width, each with only the parts it needs. Green means
 * the change is good, red that it isn't. Screen readers hear the full amount ("₹2.02 lakh").
 */
export const DashboardRow: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(220px, 1fr))",
        alignItems: "start",
        gap: 16,
        maxWidth: 1180,
      }}
    >
      <WizSummaryCard
        title="Outstanding balance"
        value="₹202.4K"
        valueLabel="₹2.02 lakh"
        badge="12 Overdue"
        badgeColor="red"
        legend={LEGEND}
        footer="312 confirmed · 14 unfulfilled"
      />
      <WizSummaryCard
        title="Confirmed order value"
        value="₹4.24M"
        valueLabel="₹42.4 lakh"
        badge="+3.5%"
        badgeColor="green"
        footer="312 confirmed · 14 unfulfilled"
      />
      <WizSummaryCard title="Website carts" value="0" />
    </div>
  ),
};

/** On a narrow card the legend wraps to a new line instead of overflowing. */
export const Narrow: Story = {
  render: () => (
    <WizSummaryCard
      style={{ width: 240 }}
      title="Outstanding balance"
      value="₹202.4K"
      badge="12 Overdue"
      badgeColor="red"
      legend={LEGEND}
      footer="312 confirmed · 14 unfulfilled"
    />
  ),
};
