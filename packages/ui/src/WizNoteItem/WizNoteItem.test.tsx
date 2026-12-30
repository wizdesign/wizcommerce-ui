import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WizNoteItem } from "./WizNoteItem";
import type { WizNoteItemProps } from "./WizNoteItem.types";

const base = {
  author: "Riya Sharma",
  timestamp: "24 Nov, 2026 · 11:20",
  dateTime: "2026-11-24T11:20",
  note: "Asked for brass samples.",
};

const inList = (ui: React.ReactElement) => render(<ul aria-label="Customer notes">{ui}</ul>);

function Editable(props: Partial<WizNoteItemProps> & { onSaved?: (n: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(base.note);
  return (
    <WizNoteItem
      {...base}
      {...props}
      note={note}
      editing={editing}
      onEdit={() => setEditing(true)}
      onCancel={() => setEditing(false)}
      onSave={(n) => {
        setNote(n);
        setEditing(false);
        props.onSaved?.(n);
      }}
    />
  );
}

describe("WizNoteItem", () => {
  it("is a list item with author, a <time> and the note, avatar hidden", () => {
    inList(<WizNoteItem {...base} />);
    const item = screen.getByRole("listitem");
    expect(item.textContent).toBe("RSRiya Sharma24 Nov, 2026 · 11:20Asked for brass samples.");
    expect(item.querySelector("time")?.getAttribute("datetime")).toBe("2026-11-24T11:20");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("adds · Edited after the timestamp", () => {
    inList(<WizNoteItem {...base} edited />);
    expect(screen.getByText("· Edited")).toBeTruthy();
  });

  it("has no menu on someone else's note", () => {
    inList(<WizNoteItem {...base} />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("opens a named menu with Edit and Delete on the viewer's own note", () => {
    const onDelete = vi.fn();
    inList(<WizNoteItem {...base} onEdit={() => {}} onDelete={onDelete} />);
    const menu = screen.getByRole("button", { name: "Note options" });
    expect(menu.getAttribute("aria-haspopup")).toBe("menu");
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(menu);
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it("moves focus into the field on Edit, saves with Ctrl+Enter and returns focus to the menu", () => {
    const onSaved = vi.fn();
    inList(<Editable onSaved={onSaved} />);
    fireEvent.click(screen.getByRole("button", { name: "Note options" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    const field = screen.getByRole("textbox", { name: "Edit note" }) as HTMLTextAreaElement;
    expect(document.activeElement).toBe(field);
    expect(field.selectionStart).toBe(base.note.length);
    expect(screen.getByRole("button", { name: "Cancel edit" })).toBeTruthy();
    fireEvent.change(field, { target: { value: "Samples sent." } });
    fireEvent.keyDown(field, { key: "Enter", ctrlKey: true });
    expect(onSaved).toHaveBeenCalledWith("Samples sent.");
    expect(screen.getByText("Samples sent.")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Note options" }));
  });

  it("keeps focus in the upper note's field when editing moves up from the lower note", () => {
    function Two() {
      const [editingId, setEditingId] = useState<string | null>(null);
      return (
        <ul aria-label="Customer notes">
          {["upper", "lower"].map((id) => (
            <WizNoteItem
              key={id}
              {...base}
              note={`${id} note`}
              editing={editingId === id}
              onEdit={() => setEditingId(id)}
              onCancel={() => setEditingId(null)}
              onSave={() => setEditingId(null)}
            />
          ))}
        </ul>
      );
    }
    render(<Two />);
    const [upperMenu, lowerMenu] = screen.getAllByRole("button", { name: "Note options" });
    fireEvent.click(lowerMenu!);
    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    expect((document.activeElement as HTMLTextAreaElement).value).toBe("lower note");
    fireEvent.click(upperMenu!);
    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    const field = screen.getByRole("textbox", { name: "Edit note" }) as HTMLTextAreaElement;
    expect(field.value).toBe("upper note");
    expect(document.activeElement).toBe(field);
  });

  it("cancels with Esc and keeps the note", () => {
    inList(<Editable />);
    fireEvent.click(screen.getByRole("button", { name: "Note options" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Edit" }));
    const field = screen.getByRole("textbox", { name: "Edit note" });
    fireEvent.change(field, { target: { value: "Changed" } });
    fireEvent.keyDown(field, { key: "Escape" });
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByText(base.note)).toBeTruthy();
  });
});
