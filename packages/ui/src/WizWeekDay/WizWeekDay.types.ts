import type { ButtonHTMLAttributes } from "react";

export interface WizWeekDayProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** Figma `Weekday`, e.g. "SUN". */
  weekday: string;
  /** Figma `Date`, e.g. "26". */
  date: string;
  /** The full date read by screen readers, e.g. "Sunday, 26 November". */
  "aria-label": string;
  /** Figma State=Selected: aria-selected; this day is the Tab stop (roving tabindex). */
  selected?: boolean;
  /** Figma State=Today: aria-current="date" (ring, or a dot when also selected). */
  today?: boolean;
}
