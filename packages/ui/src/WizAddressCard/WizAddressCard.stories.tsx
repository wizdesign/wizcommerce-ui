import type { Meta, StoryObj } from "@storybook/react-vite";
import { hidden, pick } from "../_story/controls";
import { WizAddressCard } from "./WizAddressCard";

const ADDRESS = "Brass House Traders\n14, 2nd Cross, Indiranagar\nBengaluru, Karnataka 560038";

const meta: Meta<typeof WizAddressCard> = {
  title: "Molecules/WizAddressCard",
  component: WizAddressCard,
  argTypes: {
    type: pick(["contact", "address"]),
    title: pick(["Customer details", "Billing address", "Shipping address"]),
    headingLevel: hidden,
    onEdit: hidden,
    editLabel: hidden,
    address: hidden,
  },
  args: {
    type: "contact",
    title: "Customer details",
    name: "Riya Sharma",
    role: "Head of purchasing",
    email: "riya@brasshouse.in",
    address: ADDRESS,
    phone: "+91 98765 43210",
    links: true,
  },
  render: (args) => <WizAddressCard {...args} style={{ width: 421 }} onEdit={() => {}} />,
};
export default meta;
type Story = StoryObj<typeof WizAddressCard>;

export const Playground: Story = {};

/**
 * The customer, billing and shipping blocks of an order: three cards in a row, the same width,
 * gap 24, aligned to the top. Each edit button names the card it edits.
 */
export const OrderRow: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        alignItems: "start",
        gap: 24,
        maxWidth: 1100,
      }}
    >
      <WizAddressCard
        title="Customer details"
        name="Riya Sharma"
        role="Head of purchasing"
        email="riya@brasshouse.in"
        phone="+91 98765 43210"
        onEdit={() => {}}
      />
      <WizAddressCard
        type="address"
        title="Billing address"
        name="Riya Sharma"
        address={ADDRESS}
        phone="+91 98765 43210"
        onEdit={() => {}}
      />
      <WizAddressCard
        type="address"
        title="Shipping address"
        name="Arjun Mehta"
        address={
          "Brass House Warehouse\nPlot 22, KIADB Industrial Area\nHoskote, Karnataka 562114"
        }
        phone="+91 99001 22334"
        onEdit={() => {}}
      />
    </div>
  ),
};

/** Read-only, for invoices and shipped orders: no edit button. */
export const ReadOnly: Story = {
  render: () => (
    <WizAddressCard
      type="address"
      title="Billing address"
      name="Riya Sharma"
      address={ADDRESS}
      phone="+91 98765 43210"
      style={{ width: 421 }}
    />
  ),
};
