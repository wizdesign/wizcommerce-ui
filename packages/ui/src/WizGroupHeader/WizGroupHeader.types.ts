import type { HTMLAttributes } from "react";

export interface WizGroupHeaderProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Figma `Label`: the group name, a word or two. */
  label: string;
  /** Figma `Count`: how many rows the group holds, shown in a neutral WizBadge. */
  count?: number | string;
  /** Figma `Show count`. Default true; nothing shows without a `count`. */
  showCount?: boolean;
  /**
   * The count as screen readers hear it, after the label: "3 activities" makes the button
   * "Today, 3 activities". Default the count itself.
   */
  countLabel?: string;
  /** Figma `State`, controlled. Pair with `onExpandedChange`. */
  expanded?: boolean;
  /** Figma `State` when uncontrolled. Default true (Expanded). */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** The id of the group's rows, for aria-controls. */
  controls?: string;
  /**
   * Fill the row, so the hover surface and click area span the list (Figma: set it to Fill in
   * lists). Default false: the header hugs its content.
   */
  fullWidth?: boolean;
  /** The heading level. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}
