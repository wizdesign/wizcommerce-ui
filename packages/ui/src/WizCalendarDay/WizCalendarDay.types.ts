import type { ButtonHTMLAttributes } from "react";

export type WizCalendarDayRange = "start" | "middle" | "end";

export interface WizCalendarDayProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** Figma `Date`: the day number. */
  date: string;
  /** The full date read by screen readers, e.g. "Friday, 20 Nov, 2026". */
  "aria-label": string;
  /** Figma State=Selected: aria-selected. */
  selected?: boolean;
  /** Figma State=Today: aria-current="date" (ring, or a dot when also selected). */
  today?: boolean;
  /** Figma State=Range start / In range / Range end: a joined band; every day in it is selected. */
  range?: WizCalendarDayRange;
  /** Figma State=Outside month: a day from the previous or next month. */
  outsideMonth?: boolean;
  /**
   * Figma `Focused`: shows the focus ring (with a 2 px surface gap) on any state, for the grid's
   * active cell. Keyboard focus shows it too.
   */
  focused?: boolean;
}
