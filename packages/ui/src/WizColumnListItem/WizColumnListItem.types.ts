import type { ButtonHTMLAttributes, LiHTMLAttributes } from "react";

export interface WizColumnListItemProps extends Omit<
  LiHTMLAttributes<HTMLLIElement>,
  "children"
> {
  /** Figma `Column name`: the table header text, in sentence case. One line, ends in "…". */
  name: string;
  /** Figma Checked=On / Off: whether the column shows. The whole row toggles it. */
  checked?: boolean;
  /** Called with the new value when the row or checkbox is clicked, or Space is pressed on it. */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * Figma Checked=Locked: always shown. The checkbox is ticked and can't change, the handle is
   * hidden (the name keeps its place) and a lock follows the name. Keep locked rows at the top.
   */
  locked?: boolean;
  /** Figma `Pinned`: the column stays at the left of the table. */
  pinned?: boolean;
  /**
   * Figma `Show pin`: give this to show the pin toggle ("Pin {name}", aria-pressed). Unpinned,
   * it shows on hover and focus. Leave it out for columns that can't be pinned.
   */
  onPinnedChange?: (pinned: boolean) => void;
  /** Figma State=Dragging: lifted with elevation/2 while your drag-and-drop library moves it. */
  dragging?: boolean;
  /** 1-based place in the list, for the "moved to position 2 of 6" announcement. */
  position?: number;
  /** How many rows the list has. */
  count?: number;
  /**
   * Keyboard reordering: Space on the handle picks the row up, ArrowUp / ArrowDown call this
   * with -1 / 1 (move the row in your list), Space drops it and Escape calls `onMoveCancel`.
   * Without it the handle only works with your pointer drag-and-drop.
   */
  onMove?: (step: -1 | 1) => void;
  /** Escape while the row is picked up: put it back where it started. */
  onMoveCancel?: () => void;
  /** Spread onto the drag handle, e.g. a drag-and-drop library's listeners and attributes. */
  handleProps?: ButtonHTMLAttributes<HTMLButtonElement>;
}
