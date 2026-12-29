import type { LiHTMLAttributes, MouseEvent } from "react";

export interface WizChatHistoryItemProps extends Omit<
  LiHTMLAttributes<HTMLLIElement>,
  "title" | "onClick" | "children"
> {
  /** Figma `Title`: what the chat is about, in sentence case. One line, ends in "…". */
  title: string;
  /** Figma `Time`: when it was last active: "12 minutes ago", "Yesterday", "24 Nov". */
  time: string;
  /** Machine-readable time for the `<time datetime>` element, e.g. "2026-11-24T16:05". */
  dateTime?: string;
  /** Figma State=Active: the open chat. Marks the row `aria-current="page"`. */
  active?: boolean;
  /** Opens the chat as a link (the history is navigation). The whole row is clickable. */
  href?: string;
  /** Opens the chat as a button, when there's no URL for it. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Adds Rename to the ⋮ menu, which shows on hover or focus in place of the time. */
  onRename?: () => void;
  /** Adds Delete to the ⋮ menu. */
  onDelete?: () => void;
  /** Accessible name of the ⋮ button. Default "More actions for {title}". */
  menuLabel?: string;
}
