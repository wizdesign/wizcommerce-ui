import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { hidden } from "../_story/controls";
import { WizCustomerCard } from "./WizCustomerCard";

const meta: Meta<typeof WizCustomerCard> = {
  title: "Molecules/WizCustomerCard",
  component: WizCustomerCard,
  argTypes: {
    onCart: hidden,
    onView: hidden,
    cartAriaLabel: hidden,
    viewAriaLabel: hidden,
    headingLevel: hidden,
    avatarSrc: hidden,
    avatarInitials: hidden,
  },
  args: {
    name: "Brass House Traders",
    code: "CUS-10482",
    address: "14, 2nd Cross, Indiranagar, Bengaluru",
    orders: "8 orders",
    quotes: "12 quotes",
    drafts: "1 draft",
    avatar: true,
    badge: "Customer",
  },
  render: (args) => (
    <WizCustomerCard {...args} style={{ width: 380 }} onCart={() => {}} onView={() => {}} />
  ),
};
export default meta;
type Story = StoryObj<typeof WizCustomerCard>;

export const Playground: Story = {};

const CUSTOMERS = [
  {
    name: "Brass House Traders",
    code: "CUS-10482",
    address: "14, 2nd Cross, Indiranagar, Bengaluru",
    orders: "8 orders",
    quotes: "12 quotes",
    drafts: "1 draft",
    badge: "Customer",
  },
  {
    name: "Oak & Iron Co.",
    code: "CUS-10511",
    address: "Plot 22, KIADB Industrial Area, Hoskote",
    orders: "3 orders",
    quotes: "5 quotes",
    drafts: "No drafts",
    badge: "Prospect",
    badgeColor: "blue" as const,
  },
  {
    name: "Unit 4 Hardware and Fittings Private Limited",
    code: "CUS-10533",
    address: "Unit 4, Brass House, 14, 2nd Cross, HAL 2nd Stage, Indiranagar, Bengaluru 560038",
    orders: "21 orders",
    quotes: "4 quotes",
    drafts: "2 drafts",
    badge: "Customer",
  },
];

/**
 * Choosing a customer before a new order: cards the same width in a column. The badge tells
 * customers from prospects; long names and addresses end in "…". Each card's actions are named
 * after it.
 */
function PickerDemo() {
  const [last, setLast] = useState("Nothing yet");
  return (
    <div style={{ display: "grid", gap: 12, width: 380 }}>
      {CUSTOMERS.map((cu) => (
        <WizCustomerCard
          key={cu.code}
          {...cu}
          onCart={() => setLast(`Cart started for ${cu.name}`)}
          onView={() => setLast(`Opened ${cu.name}`)}
        />
      ))}
      <p role="status" style={{ font: "14px sans-serif", margin: 0 }}>
        {last}
      </p>
    </div>
  );
}

export const Picker: Story = { render: () => <PickerDemo /> };

/** A read-only screen: no Cart chip, no badge, no avatar. View stays bottom-right. */
export const ReadOnly: Story = {
  render: () => (
    <WizCustomerCard
      style={{ width: 380 }}
      name="Brass House Traders"
      code="CUS-10482"
      address="14, 2nd Cross, Indiranagar, Bengaluru"
      orders="8 orders"
      quotes="12 quotes"
      drafts="1 draft"
      avatar={false}
      onView={() => {}}
    />
  ),
};
