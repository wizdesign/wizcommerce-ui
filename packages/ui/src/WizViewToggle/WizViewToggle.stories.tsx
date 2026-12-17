import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LayoutGridIcon } from "@wizdesign/icons/LayoutGridIcon";
import { ListViewIcon } from "@wizdesign/icons/ListViewIcon";
import { WizViewToggle } from "./WizViewToggle";

const views = [
  { value: "grid", label: "Grid view", icon: LayoutGridIcon },
  { value: "list", label: "List view", icon: ListViewIcon },
];

const meta: Meta<typeof WizViewToggle> = {
  title: "Molecules/WizViewToggle",
  component: WizViewToggle,
  args: { "aria-label": "View", items: views, type: "icon", size: "md" },
  argTypes: { items: { control: false } },
};
export default meta;

/** Figma A: grid / list for a product listing. */
export const Playground: StoryObj<typeof WizViewToggle> = {};

/** Figma B: an order status filter, with a count on Open. */
export const OrderStatus: StoryObj<typeof WizViewToggle> = {
  args: {
    "aria-label": "Order status",
    type: "text",
    items: [
      { value: "all", label: "All" },
      { value: "open", label: "Open", count: "3", notification: "red" },
      { value: "packed", label: "Packed" },
      { value: "shipped", label: "Shipped" },
      { value: "closed", label: "Closed" },
    ],
  },
};

/** Figma C: the three types at both sizes. */
export const Types: StoryObj<typeof WizViewToggle> = {
  render: () => (
    <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
      {(["md", "sm"] as const).map((size) => (
        <div key={size} style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <WizViewToggle aria-label="View" size={size} items={views} />
          <WizViewToggle
            aria-label="Order status"
            type="text"
            size={size}
            items={["All", "Open", "Packed"].map((l) => ({ value: l, label: l }))}
          />
          <WizViewToggle
            aria-label="Runs"
            type="segmented"
            size={size}
            items={["Scheduled", "Test runs"].map((l) => ({ value: l, label: l }))}
          />
        </div>
      ))}
    </div>
  ),
};

/** Figma D: the toggle switches the view below it in place. */
export const LiveSwitch: StoryObj<typeof WizViewToggle> = {
  render: function LiveSwitch() {
    const [view, setView] = useState("grid");
    const products = ["Sofa", "Lamp", "Table", "Chair"];
    return (
      <div style={{ display: "grid", gap: 12, width: 320 }}>
        <WizViewToggle aria-label="View" items={views} value={view} onValueChange={setView} />
        <div
          style={{
            display: "grid",
            gap: 8,
            gridTemplateColumns: view === "grid" ? "1fr 1fr" : "1fr",
          }}
        >
          {products.map((p) => (
            <div key={p} style={{ padding: 12, border: "1px solid #e2e2e0", fontSize: 14 }}>
              {p}
            </div>
          ))}
        </div>
      </div>
    );
  },
};
