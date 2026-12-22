import type { HTMLAttributes, ReactNode } from "react";

export interface WizInlineNoteProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Figma `Note text`: the note or warning, written as a sentence. */
  children: ReactNode;
  /**
   * Figma `Type`. note: something a person wrote, with More and delete. alert: a system warning in
   * the warning colours, no actions; it is a `role="status"`, so one that appears after an action
   * (a price-list change, say) is announced. Default note.
   */
  type?: "note" | "alert";
  /** Figma `Expanded`, controlled: false keeps the text to one line ending in "…". */
  expanded?: boolean;
  /** Starting `expanded` when uncontrolled. Default false (don't start notes expanded). */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /**
   * Figma `Show more`: the More / Less link on notes. Turn it off when the note already fits on one
   * line, so there is no link that does nothing. Default true.
   */
  showMore?: boolean;
  /** Shows the delete button on notes and is called when it is pressed. Ask first if the note isn't the user's own. */
  onDelete?: () => void;
  /** The delete button's name. Default "Delete note". */
  deleteLabel?: string;
}
