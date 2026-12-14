import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizTab } from "./WizTab";
import { iconChoice, pick } from "../_story/controls";
import { LayoutGridIcon, ListViewIcon } from "@wizdesign/icons";

const meta: Meta<typeof WizTab> = {
  title: "Atoms/WizTab",
  component: WizTab,
  argTypes: {
    label: pick(["Quotes", "Orders", "Invoices", "Tab1"]),
    count: pick(["1", "3", "12", "99+"]),
    icon: iconChoice,
  },
  args: { label: "Quotes", variant: "chip", selected: true, count: "3", showChevron: false },
  render: (args) => (
    <div role="tablist" aria-label="Orders">
      <WizTab {...args} />
    </div>
  ),
};
export default meta;

export const Playground: StoryObj<typeof WizTab> = {};

/** A tablist for each look. */
export const TabLists: StoryObj<typeof WizTab> = {
  render: function TabLists() {
    const [sel, setSel] = useState("Quotes");
    const tabs = ["Orders", "Quotes", "Invoices"];
    return (
      <div style={{ display: "grid", gap: 16 }}>
        {(
          [
            "chip",
            "underline",
            "chip-rounded",
            "chip-square",
            "segment",
            "segment-small",
          ] as const
        ).map((v) => (
          <div
            key={v}
            role="tablist"
            aria-label={`Documents (${v})`}
            style={{ display: "flex", gap: 4 }}
          >
            {tabs.map((t) => (
              <WizTab
                key={t}
                variant={v}
                label={t}
                selected={sel === t}
                onClick={() => setSel(t)}
                notification={t === "Quotes" ? "red" : undefined}
                count="3"
              />
            ))}
          </div>
        ))}
        <div role="tablist" aria-label="View" style={{ display: "flex", gap: 4 }}>
          <WizTab variant="segment-icon" label="Grid view" icon={LayoutGridIcon} selected />
          <WizTab variant="segment-icon" label="List view" icon={ListViewIcon} />
        </div>
      </div>
    );
  },
};
