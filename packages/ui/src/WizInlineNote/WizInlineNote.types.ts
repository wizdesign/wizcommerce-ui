import type { HTMLAttributes, ReactNode } from "react";

export interface WizInlineNoteProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Figma `Note text`: the note or warning, written as a sentence. */
  children: ReactNode;
  /**
   * Figma `Type`. note: something a person wrote, with More and delete. alert: a system warning in
   * the warning colours, no actions, always showing its full text. It is a `role="status"`, but
   * screen readers often miss a status added to the page together with its text: to announce an
   * alert that appears after an action (a price-list change, say), keep it on the page and change
   * its text. Default note.
   */
  type?: "note" | "alert";
  /** Figma `Expanded`, controlled: false keeps a note to one line ending in "…". Alerts ignore it. */
  expanded?: boolean;
  /** Starting `expanded` when uncontrolled. Default false (don't start notes expanded). */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /**
   * Figma `Show more`: the More / Less link on notes. More appears only when the collapsed text is
   * cut off (re-checked when the width, text or fonts change); false turns it off. Default true.
   */
  showMore?: boolean;
  /** Shows the delete button on notes and is called when it is pressed. Ask first if the note isn't the user's own. */
  onDelete?: () => void;
  /** The delete button's name. Default "Delete note". */
  deleteLabel?: string;
}
