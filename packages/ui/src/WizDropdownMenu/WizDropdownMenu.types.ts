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

/** What names the popup: a visible `header`, or else an invisible `label`. One is required. */
export type WizDropdownMenuName =
  | {
      /** Figma Export `Title`: a small heading above the rows ("Download as"). Names the popup. */
      header: string;
      /** Not needed when `header` names the popup. */
      label?: string;
    }
  | {
      header?: undefined;
      /** The popup's accessible name, e.g. "Sort by". Required when there's no `header`. */
      label: string;
    };

interface WizDropdownMenuBaseProps {
  /** Whether the menu shows. Controlled: change it from `onClose` and the trigger's click. */
  open: boolean;
  /** The trigger the menu opens from. Focus returns to it on Escape. */
  anchorEl: HTMLElement | null;
  /** Called on Escape, Tab out of the menu, or a click outside the menu and its trigger. */
  onClose: (reason: WizDropdownMenuCloseReason) => void;
  /** The rows: WizMenuItems. */
  children: ReactNode;
  /**
   * Figma Filter `Search`: a WizSearchBar above the rows. ArrowDown moves from it to the rows and
   * ArrowUp from the first row back to it. With a search or a footer the popup is a dialog.
   */
  search?: ReactNode;
  /** Figma Filter `Footer`: actions under the rows, e.g. Clear and Apply. */
  footer?: ReactNode;
  /** See `WizDropdownMenuLayout`. Default `list`. */
  layout?: WizDropdownMenuLayout;
  /** Panel width (px or any CSS width). Default: fits the rows. */
  width?: number | string;
  /**
   * Tallest the panel may get (px or any CSS length). It never grows past the space between the
   * trigger and the edge of the window either; the rows scroll while the header, search and
   * footer stay put.
   */
  maxHeight?: number | string;
  /** Where the menu opens relative to the trigger. Default `bottom-start`. */
  placement?: WizDropdownMenuPlacement;
  /** Gap between the trigger and the menu, in px. Default the `component/xs` token (4 px). */
  offset?: number;
  /** Render in place instead of in a portal at the end of `body`. */
  disablePortal?: boolean;
  /**
   * `id` of the popup: the dialog when there's a search or footer, else the menu. Point the
   * trigger's `aria-controls` at it.
   */
  id?: string;
  className?: string;
}

export type WizDropdownMenuProps = WizDropdownMenuBaseProps & WizDropdownMenuName;
