import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizBadge } from "../WizBadge";
import { WizKeyValueRow } from "../WizKeyValueRow";
import { choose, hidden, pick } from "../_story/controls";
import { WizAccordion } from "./WizAccordion";

const shipping = (
  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    <WizKeyValueRow label="Ship to" value="214 Market St, Springfield" />
    <WizKeyValueRow label="Carrier" value="UPS Ground" />
    <WizKeyValueRow label="Tracking" value="1Z 999 AA1 0123 4567" />
  </div>
);

const meta: Meta<typeof WizAccordion> = {
  title: "Molecules/WizAccordion",
  component: WizAccordion,
  argTypes: {
    title: pick(["Shipping address", "Payment terms", "Order details"]),
    badge: choose({
      "(none)": undefined,
      Delivered: <WizBadge label="Delivered" />,
      "3 items": <WizBadge label="3 items" color="neutral" />,
    }),
    action: choose({
      "(none)": undefined,
      Edit: { label: "Edit shipping", onClick: () => {} },
    }),
    device: pick(["web", "mobile"]),
    headingLevel: pick([2, 3, 4, 5, 6]),
    children: hidden,
    search: hidden,
    expanded: hidden,
  },
  args: { title: "Shipping address", defaultExpanded: true, divider: true, children: shipping },
  render: (args) => (
    <div style={{ width: args.device === "mobile" ? 375 : 560 }}>
      <WizAccordion {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof WizAccordion>;

/** Click anywhere on the title bar, or Tab to it and press Enter or Space. */
export const Playground: Story = {};

/** The real-instance example from Figma: one open section with a badge and Edit, two closed. */
export const Sections: Story = {
  render: function Sections() {
    const [open, setOpen] = useState("shipping");
    const toggle = (id: string) => (next: boolean) => setOpen(next ? id : "");
    return (
      <div style={{ width: 560 }}>
        <WizAccordion
          title="Shipping address"
          badge={<WizBadge label="Delivered" />}
          action={{ label: "Edit shipping", onClick: () => {} }}
          expanded={open === "shipping"}
          onExpandedChange={toggle("shipping")}
        >
          {shipping}
        </WizAccordion>
        <WizAccordion
          title="Payment terms"
          expanded={open === "payment"}
          onExpandedChange={toggle("payment")}
        >
          <WizKeyValueRow label="Terms" value="Net 30" />
        </WizAccordion>
        <WizAccordion
          title="Notes"
          divider={false}
          expanded={open === "notes"}
          onExpandedChange={toggle("notes")}
        >
          <WizKeyValueRow label="Note" value="Leave at dock 3" />
        </WizAccordion>
      </div>
    );
  },
};

/** Mobile: no hover fill; a search (when given) moves under the title. */
export const Mobile: Story = {
  args: { device: "mobile", badge: <WizBadge label="3 items" color="neutral" /> },
};

/** A long title truncates; the badge and actions stay in place. */
export const LongTitle: Story = {
  args: {
    title: "Payment details, billing address and the purchase order reference for accounting",
    badge: <WizBadge label="Due" color="yellow" />,
    action: { label: "Edit payment", onClick: () => {} },
  },
};
