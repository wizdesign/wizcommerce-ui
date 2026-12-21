import type { HTMLAttributes } from "react";

export interface WizWeekStripProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "onSelect"
> {
  /** The week's first day. The strip shows it and the six days after it. */
  weekStart: Date;
  /**
   * The selected day (Figma State=Selected), controlled. The agenda below follows it. When it
   * isn't in this week (after paging), no cell is bold and Tab lands on today, or the first day.
   */
  selected?: Date | null;
  /** Called with the day the user clicked or arrowed to. */
  onSelect?: (date: Date) => void;
  /** Which day is today (Figma State=Today): outlined, or a dot when also selected. Default now. */
  today?: Date;
  /** Days that can't be picked: drawn disabled and skipped by the arrow keys. */
  isDayDisabled?: (date: Date) => boolean;
  /** Figma `Show pager`: previous / next-week buttons at both ends. Default false. */
  pager?: boolean;
  onPreviousWeek?: () => void;
  onNextWeek?: () => void;
  /** The day list's name for screen readers. Default "Week of 26 Jul". */
  label?: string;
  /** Locale for the weekday labels and the full dates screen readers hear. Default "en-GB". */
  locale?: string;
}
