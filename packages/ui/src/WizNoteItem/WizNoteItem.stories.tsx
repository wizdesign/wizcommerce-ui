import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { hidden, pick } from "../_story/controls";
import { WizNoteItem } from "./WizNoteItem";

const list = { width: 460, margin: 0, padding: 0 };

const meta = {
  title: "Molecules/WizNoteItem",
  component: WizNoteItem,
  args: {
    author: "Riya Sharma",
    timestamp: "24 Nov, 2026 · 11:20",
    dateTime: "2026-11-24T11:20",
    note: "Asked for brass samples of the Preston line before the Q4 order.",
    edited: false,
  },
  argTypes: {
    author: pick(["Riya Sharma", "Mira Joshi", "Arjun Mehta"]),
    timestamp: pick(["24 Nov, 2026 · 11:20", "18 Nov, 2026 · 09:42"]),
    note: pick([
      "Asked for brass samples of the Preston line before the Q4 order.",
      "Prefers freight on Tuesdays. Dock B closes at 4 pm, so confirm before booking. Ask for Sunil at the gate; he signs for everything over 40 kg and needs the order number on the box.",
      "Credit limit raised to ₹5L.",
    ]),
    dateTime: hidden,
    avatar: hidden,
    onEdit: hidden,
    onDelete: hidden,
    editing: hidden,
    onSave: hidden,
    onCancel: hidden,
    menuLabel: hidden,
    fieldLabel: hidden,
  },
  render: (args) => (
    <ul aria-label="Customer notes" style={list}>
      <WizNoteItem {...args} />
    </ul>
  ),
} satisfies Meta<typeof WizNoteItem>;
export default meta;
type Story = StoryObj<typeof meta>;

/** A note someone else wrote: no menu. */
export const Playground: Story = {};

/** The viewer's own note: hover or Tab to it to show the menu, then pick Edit. */
export const OwnNote: Story = {
  render: function OwnNote(args) {
    const [note, setNote] = useState(args.note);
    const [editing, setEditing] = useState(false);
    const [edited, setEdited] = useState(false);
    return (
      <ul aria-label="Customer notes" style={list}>
        <WizNoteItem
          {...args}
          note={note}
          edited={edited}
          editing={editing}
          onEdit={() => setEditing(true)}
          onDelete={() => setNote("")}
          onCancel={() => setEditing(false)}
          onSave={(next) => {
            if (next !== note) setEdited(true);
            setNote(next);
            setEditing(false);
          }}
        />
      </ul>
    );
  },
};

interface Note {
  id: string;
  author: string;
  timestamp: string;
  dateTime: string;
  note: string;
  edited?: boolean;
  mine?: boolean;
}

const NOTES: Note[] = [
  {
    id: "1",
    author: "Riya Sharma",
    timestamp: "24 Nov, 2026 · 11:20",
    dateTime: "2026-11-24T11:20",
    note: "Asked for brass samples of the Preston line before the Q4 order.",
    mine: true,
  },
  {
    id: "2",
    author: "Mira Joshi",
    timestamp: "22 Nov, 2026 · 16:05",
    dateTime: "2026-11-22T16:05",
    note: "Prefers freight on Tuesdays. Dock B closes at 4 pm, so confirm before booking.",
    edited: true,
  },
  {
    id: "3",
    author: "Riya Sharma",
    timestamp: "18 Nov, 2026 · 09:42",
    dateTime: "2026-11-18T09:42",
    note: "Credit limit raised to ₹5L after the October review.",
    mine: true,
  },
];

/**
 * Notes on a customer, newest first. Only the viewer's own notes (Riya's) have a menu, and only
 * one note is in Editing at a time.
 */
export const NotesList: Story = {
  render: function NotesList() {
    const [notes, setNotes] = useState(NOTES);
    const [editingId, setEditingId] = useState<string | null>(null);
    return (
      <ul
        aria-label="Customer notes"
        style={{ ...list, display: "flex", flexDirection: "column", gap: 24 }}
      >
        {notes.map((n) => (
          <WizNoteItem
            key={n.id}
            author={n.author}
            timestamp={n.timestamp}
            dateTime={n.dateTime}
            note={n.note}
            edited={n.edited}
            editing={editingId === n.id}
            onEdit={n.mine ? () => setEditingId(n.id) : undefined}
            onDelete={
              n.mine ? () => setNotes((all) => all.filter((x) => x.id !== n.id)) : undefined
            }
            onCancel={() => setEditingId(null)}
            onSave={(next) => {
              setNotes((all) =>
                all.map((x) =>
                  x.id === n.id ? { ...x, note: next, edited: x.edited || next !== x.note } : x,
                ),
              );
              setEditingId(null);
            }}
          />
        ))}
      </ul>
    );
  },
};
