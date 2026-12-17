import type { ReactNode } from "react";

/**
 * How rows sit in the panel, from the Figma `Type`s:
 * - `list` (Actions, Choices, Filter): full-width rows, 8 px above and below the list.
 * - `spaced` (Described): like `list` with 4 px between rows, for two-line tile rows.
 * - `inset` (Export): 8 px all round the panel; rows get 8 px padding and rounded corners.
 */
export type WizDropdownMenuLayout = "list" | "spaced" | "inset";

export type WizDropdownMenuPlacement = "bottom-start" | "bottom-end" | "top-start" | "top-end";

/** Why the menu asked to close. Closing after a row is picked is up to the row's `onClick`. */
export type WizDropdownMenuCloseReason =
  "escapeKeyDown" | "tabKeyDown" | "focusOut" | "clickAway";

export interface WizDropdownMenuProps {
  /** Whether the menu shows. Controlled: change it from `onClose` and the trigger's click. */
  open: boolean;
  /** The trigger the menu opens from. Focus returns to it on Escape. */
  anchorEl: HTMLElement | null;
  /** Called on Escape, Tab out of the menu, or a click outside the menu and its trigger. */
  onClose: (reason: WizDropdownMenuCloseReason) => void;
  /** The rows: WizMenuItems. */
  children: ReactNode;
  /** The menu's accessible name, e.g. "Sort by". Use when no `header` names it. */
  label?: string;
  /** Figma Export `Title`: a small heading above the rows ("Download as"). Names the menu. */
  header?: string;
  /** Figma Filter `Search`: a WizSearchBar above the rows. ArrowDown moves from it to the rows. */
  search?: ReactNode;
  /** Figma Filter `Footer`: actions under the rows, e.g. Clear and Apply. */
  footer?: ReactNode;
  /** See `WizDropdownMenuLayout`. Default `list`. */
  layout?: WizDropdownMenuLayout;
  /** Panel width (px or any CSS width). Default: fits the rows. */
  width?: number | string;
  /** Where the menu opens relative to the trigger. Default `bottom-start`. */
  placement?: WizDropdownMenuPlacement;
  /** Gap between the trigger and the menu, in px. Default 4. */
  offset?: number;
  /** Render in place instead of in a portal at the end of `body`. */
  disablePortal?: boolean;
  /** `id` of the menu (role="menu"); point the trigger's `aria-controls` at it. */
  id?: string;
  className?: string;
}
