import type { Meta, StoryObj } from "@storybook/react-vite";
import { CurrencyDollarIcon } from "@wizdesign/icons/CurrencyDollarIcon";
import { FileInvoiceIcon } from "@wizdesign/icons/FileInvoiceIcon";
import { CartIcon } from "@wizdesign/icons/CartIcon";
import { FileIcon } from "@wizdesign/icons/FileIcon";
import { Receipt2Icon } from "@wizdesign/icons/Receipt2Icon";
import { hidden, pick } from "../_story/controls";
import { WizStatCard } from "./WizStatCard";

const meta: Meta<typeof WizStatCard> = {
  title: "Molecules/WizStatCard",
  component: WizStatCard,
  argTypes: {
    color: pick(["success", "warning", "info", "primary", "secondary"]),
    icon: hidden,
    valueLabel: hidden,
  },
  args: {
    label: "Total revenue",
    value: "₹4.24L",
    valueLabel: "₹4.24 lakh",
    color: "success",
    href: "#orders",
    icon: CurrencyDollarIcon,
  },
  render: (args) => <WizStatCard {...args} style={{ width: 260 }} />,
};
export default meta;
type Story = StoryObj<typeof WizStatCard>;

export const Playground: Story = {};

/**
 * The top of the sales dashboard: a row of cards, each one link to its list. Each metric keeps
 * its own colour on every screen. Screen readers hear "Total revenue, ₹4.24 lakh".
 */
export const DashboardRow: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(5, minmax(220px, 1fr))",
        gap: 16,
        maxWidth: 1400,
      }}
    >
      <WizStatCard
        label="Total revenue"
        value="₹4.24L"
        valueLabel="₹4.24 lakh"
        icon={CurrencyDollarIcon}
        color="success"
        href="#revenue"
      />
      <WizStatCard
        label="Total orders"
        value="128"
        icon={Receipt2Icon}
        color="info"
        href="#orders"
      />
      <WizStatCard label="Drafts" value="5" icon={FileIcon} color="warning" href="#drafts" />
      <WizStatCard
        label="Website carts"
        value="12"
        icon={CartIcon}
        color="primary"
        href="#carts"
      />
      <WizStatCard
        label="Total quotes"
        value="34"
        icon={FileInvoiceIcon}
        color="secondary"
        href="#quotes"
      />
    </div>
  ),
};

/** No `href`: the card is plain text, with no chevron, hover or focus. */
export const NotALink: Story = {
  render: () => (
    <WizStatCard
      style={{ width: 260 }}
      label="Website carts"
      value="0"
      icon={CartIcon}
      color="primary"
    />
  ),
};
