import type { HTMLAttributes } from "react";

/** One category in a WizFilterTree. */
export interface WizFilterTreeItem {
  /** Unique across the whole tree; it's what `checked` and `expanded` hold. */
  id: string;
  /** The category name, from the catalogue. Truncates with "…". */
  label: string;
  /**
   * Number of products. Shown in brackets at the right edge ("(12)") and read out with the
   * name ("Candles, 12 products"). A string is shown as given and not read out separately.
   */
  count?: number | string;
  /** Sub-categories. Figma keeps trees to three levels (depth 0–2); deeper rows stop indenting. */
  children?: WizFilterTreeItem[];
  /** Greyed out; can't be ticked, and ticking a parent skips it. */
  disabled?: boolean;
}

export interface WizFilterTreeProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "defaultChecked" | "onChange"
> {
  /** The filter's name, e.g. "Category". Names the tree for screen readers. */
  label: string;
  /** The categories, in tree order. */
  items: WizFilterTreeItem[];
  /**
   * Ticked categories, as the ids of rows without children (leaves). A parent is ticked when all
   * its leaves are and shows the dash when only some are. Controlled; pair with `onCheckedChange`.
   */
  checked?: string[];
  /** Leaves ticked at first when `checked` isn't controlled. */
  defaultChecked?: string[];
  /** Called with the new list of ticked leaf ids. Ticking a parent ticks or clears all its leaves. */
  onCheckedChange?: (checked: string[]) => void;
  /** Open parents, by id. Controlled; pair with `onExpandedChange`. */
  expanded?: string[];
  /**
   * Parents open at first when `expanded` isn't controlled. Defaults to the parents of the ticked
   * leaves, so a choice stays visible when the panel opens again (Figma: Do and don't).
   */
  defaultExpanded?: string[];
  /** Called with the new list of open parents. */
  onExpandedChange?: (expanded: string[]) => void;
  /** Figma `Show count` on every row. Default true. */
  showCount?: boolean;
  /**
   * The count as screen readers hear it after the label, for a numeric `count`: `(n) => "3 items"`
   * makes the row "Candles, 3 items". Default "1 product" / "12 products".
   */
  countLabel?: (count: number) => string;
}
