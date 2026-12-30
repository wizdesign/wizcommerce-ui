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
  /**
   * Figma `Show pager`: previous / next-week buttons at both ends. Default false.
   *
   * With `pager` on, the strip switches by itself to Figma Layout=Phone when it has less than
   * 388 px (its own width, not the screen's): no buttons, the month above, and the days scroll
   * sideways across `weeksBefore` + `weeksAfter` weeks. With `pager` off it stays one week.
   */
  pager?: boolean;
  /** Called by the previous-week button. Not called in the phone layout, which has no buttons. */
  onPreviousWeek?: () => void;
  /** Called by the next-week button. Not called in the phone layout, which has no buttons. */
  onNextWeek?: () => void;
  /**
   * Phone layout: how many weeks before `weekStart`'s week it covers. Default 4. The range grows
   * to include `selected` when it falls outside.
   */
  weeksBefore?: number;
  /** Phone layout: how many weeks after `weekStart`'s week it covers. Default 8. */
  weeksAfter?: number;
  /**
   * The day list's name for screen readers. Default "Week of 26 Jul", or "Choose a day" in the
   * phone layout, which covers many weeks.
   */
  label?: string;
  /** Locale for the weekday labels and the full dates screen readers hear. Default "en-GB". */
  locale?: string;
}
