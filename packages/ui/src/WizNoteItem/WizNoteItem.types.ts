import type { LiHTMLAttributes, ReactNode } from "react";

export interface WizNoteItemProps extends Omit<LiHTMLAttributes<HTMLLIElement>, "children"> {
  /** Figma `Author`: who wrote the note. Also builds the default avatar. */
  author: string;
  /** Figma `Timestamp`: when the note was first written, as shown ("24 Nov, 2026 · 11:20"). */
  timestamp: string;
  /** Machine-readable time for the `<time datetime>` element, e.g. "2026-11-24T11:20". */
  dateTime?: string;
  /** Figma `Note`: the note itself. Plain text; wraps to any length and keeps line breaks. */
  note: string;
  /** Figma `Edited`: adds "· Edited" after the timestamp once the note has changed. */
  edited?: boolean;
  /**
   * Figma's avatar slot. Default: a decorative WizAvatar md built from `author` (the name is
   * written right beside it). Pass your own WizAvatar for a photo or a set colour.
   */
  avatar?: ReactNode;
  /**
   * Figma `Show menu`: the "Note options" menu with Edit, shown on hover or keyboard focus. Give
   * it only on the viewer's own notes.
   */
  onEdit?: () => void;
  /** Adds Delete to the menu. Like `onEdit`, only on the viewer's own notes. */
  onDelete?: () => void;
  /**
   * Figma State=Editing: the note becomes a field with Cancel and Save, and focus moves into
   * it. Controlled, so the list can keep one note in Editing at a time.
   */
  editing?: boolean;
  /** Save (or Ctrl/Cmd + Enter) in Editing, with the edited text. */
  onSave?: (note: string) => void;
  /** Cancel (or Esc) in Editing. */
  onCancel?: () => void;
  /** Accessible name of the menu button. Default "Note options". */
  menuLabel?: string;
  /** Accessible name of the field in Editing. Default "Edit note". */
  fieldLabel?: string;
}
