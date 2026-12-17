import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizKeyValueRow } from "../WizKeyValueRow";
import { hidden, pick } from "../_story/controls";
import { WizGroupHeader } from "./WizGroupHeader";

const meta: Meta<typeof WizGroupHeader> = {
  title: "Molecules/WizGroupHeader",
  component: WizGroupHeader,
  argTypes: {
    label: pick(["Today", "Yesterday", "Last week", "Section title"]),
    count: pick([0, 3, 12, 128]),
    headingLevel: pick([2, 3, 4, 5, 6]),
    expanded: hidden,
    controls: hidden,
    countLabel: hidden,
  },
  args: { label: "Today", count: 3, showCount: true, defaultExpanded: true, fullWidth: false },
};
export default meta;
type Story = StoryObj<typeof WizGroupHeader>;

/** Click it, or Tab to it and press Enter or Space. */
export const Playground: Story = {};

const groups = [
  {
    label: "Today",
    rows: [
      "Call with Maple & Oak Studio",
      "Quote sent to Brightline Retail",
      "Sample order shipped",
    ],
  },
  { label: "Yesterday", rows: ["Decision maker added", "Catalogue shared"] },
  {
    label: "Last week",
    rows: ["New this month", "Account created", "Price list updated", "Demo booked"],
  },
];

function Group({ label, rows, open: start }: { label: string; rows: string[]; open: boolean }) {
  const [open, setOpen] = useState(start);
  const id = useId();
  return (
    <div>
      <WizGroupHeader
        label={label}
        count={rows.length}
        countLabel={`${rows.length} activities`}
        fullWidth
        expanded={open}
        onExpandedChange={setOpen}
        controls={id}
      />
      <div id={id} hidden={!open} style={{ padding: "4px 8px 8px 32px" }}>
        {rows.map((r) => (
          <WizKeyValueRow key={r} label="Activity" value={r} />
        ))}
      </div>
    </div>
  );
}

/**
 * Figma's CRM activity list: headers set to Fill so the hover and click span the row. Today is
 * open; the closed groups still show how many rows they hold.
 */
export const ActivityList: Story = {
  render: () => (
    <div style={{ width: 360 }}>
      {groups.map((g, i) => (
        <Group key={g.label} {...g} open={i === 0} />
      ))}
    </div>
  ),
};

/** Without a count the header keeps its 32 px height. */
export const NoCount: Story = { args: { showCount: false } };
