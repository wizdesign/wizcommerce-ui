import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizInlineNote } from "./WizInlineNote";

const LONG =
  "Ship with the matching brass canopy; the customer approved the finish on the call and wants it gift-wrapped.";

const meta: Meta<typeof WizInlineNote> = {
  title: "Molecules/WizInlineNote",
  component: WizInlineNote,
  args: { children: LONG, type: "note", showMore: true },
  argTypes: { type: { control: "inline-radio", options: ["note", "alert"] } },
  decorators: [(Story) => <div style={{ width: 560 }}>{Story()}</div>],
};
export default meta;

type Story = StoryObj<typeof WizInlineNote>;

export const Playground: Story = { args: { onDelete: () => {} } };

/** Type=Alert: a system warning about one row, in warning colours, with no actions. */
export const Alert: Story = {
  args: {
    type: "alert",
    children: "Changing the price list updates prices on every line in this order.",
  },
};

/** A short note: it fits on one line, so More doesn't appear. */
export const ShortNote: Story = {
  args: { children: "Leave at the back door.", onDelete: () => {} },
};

/** On a cart line: deleting removes the note; the row keeps its height. */
export const OnACartLine: Story = {
  render: function OnACartLine(args) {
    const [note, setNote] = useState<string | null>(LONG);
    return (
      <div style={{ border: "1px solid #ebebe9", borderRadius: 8, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: 16 }}>
          <span>Pineapple table lamp · Qty 4</span>
          <strong>$516.00</strong>
        </div>
        {note ? (
          <WizInlineNote {...args} onDelete={() => setNote(null)}>
            {note}
          </WizInlineNote>
        ) : null}
      </div>
    );
  },
};

/** Narrow container: the text truncates, never the actions. */
export const Narrow: Story = {
  args: { onDelete: () => {} },
  decorators: [(Story) => <div style={{ width: 280 }}>{Story()}</div>],
};

/** A long alert at 343 px: it wraps to its full text, with no More. */
export const LongAlertOnPhone: Story = {
  args: {
    type: "alert",
    children: "Changing the price list updates prices on every line in this order.",
  },
  render: (args) => (
    <div style={{ width: 343 }}>
      <WizInlineNote {...args} />
    </div>
  ),
};

/** Typed line breaks stay when the note is open. */
export const LineBreaks: Story = {
  args: {
    children: "Gate code 4411\nRing twice, then wait\nLeave by the side door if nobody answers",
    defaultExpanded: true,
    onDelete: () => {},
  },
};
