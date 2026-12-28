import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { hidden, pick } from "../_story/controls";
import { WizColumnListItem } from "./WizColumnListItem";

const list = { width: 480, margin: 0, padding: 0 };

const meta: Meta<typeof WizColumnListItem> = {
  title: "Molecules/WizColumnListItem",
  component: WizColumnListItem,
  argTypes: {
    name: pick([
      "Customer",
      "Order value",
      "Date and time of the last sync with your ERP system",
    ]),
    onCheckedChange: hidden,
    onPinnedChange: hidden,
    onMove: hidden,
    onMoveCancel: hidden,
    handleProps: hidden,
    position: hidden,
    count: hidden,
  },
  args: { name: "Customer", checked: true, locked: false, pinned: false, dragging: false },
  render: function Playground(args) {
    const [checked, setChecked] = useState(args.checked);
    const [pinned, setPinned] = useState(args.pinned);
    return (
      <ul style={list} aria-label="Columns in the orders table">
        <WizColumnListItem
          {...args}
          checked={checked}
          onCheckedChange={setChecked}
          pinned={pinned}
          onPinnedChange={setPinned}
        />
      </ul>
    );
  },
};
export default meta;
type Story = StoryObj<typeof WizColumnListItem>;

export const Playground: Story = {};

interface Column {
  name: string;
  checked: boolean;
  pinned: boolean;
  locked?: boolean;
}

const COLUMNS: Column[] = [
  { name: "Customer", checked: true, pinned: true, locked: true },
  { name: "Order value", checked: true, pinned: true },
  { name: "Created on", checked: true, pinned: false },
  { name: "Fulfilment status", checked: true, pinned: false },
  { name: "PO number", checked: false, pinned: false },
  { name: "Last sync status", checked: false, pinned: false },
];

/**
 * The orders table's column picker. Click a row to show or hide its column, pin columns to the
 * left, and reorder with the keyboard: Tab to a handle, Space to pick the row up, the arrow keys
 * to move it, Space to drop it or Escape to put it back. Locked rows stay at the top.
 */
export const ColumnPicker: Story = {
  render: function ColumnPicker() {
    const [columns, setColumns] = useState(COLUMNS);
    const [before, setBefore] = useState<Column[] | null>(null);
    const locked = columns.filter((col) => col.locked).length;
    const update = (name: string, change: Partial<Column>) =>
      setColumns((all) => all.map((col) => (col.name === name ? { ...col, ...change } : col)));
    const move = (index: number, step: -1 | 1) => {
      const to = index + step;
      if (to < locked || to >= columns.length) return;
      if (!before) setBefore(columns);
      setColumns((all) => {
        const next = [...all];
        const [row] = next.splice(index, 1);
        if (row) next.splice(to, 0, row);
        return next;
      });
    };
    return (
      <ul style={list} aria-label="Columns in the orders table">
        {columns.map((col, i) => (
          <WizColumnListItem
            key={col.name}
            name={col.name}
            checked={col.checked}
            locked={col.locked}
            pinned={col.pinned}
            position={i + 1}
            count={columns.length}
            onCheckedChange={(checked) => update(col.name, { checked })}
            onPinnedChange={col.locked ? undefined : (pinned) => update(col.name, { pinned })}
            onMove={(step) => move(i, step)}
            onMoveCancel={() => {
              if (before) setColumns(before);
              setBefore(null);
            }}
          />
        ))}
      </ul>
    );
  },
};
