import type { HTMLAttributes, ReactNode } from "react";

export type WizSelectionBarLayout = "web" | "inline" | "mobile";

export interface WizSelectionBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * Figma `State`. web: replaces the table toolbar (64 px, surface, elevation/5) ·
   * inline: tinted row inside a list or picker (48 px, primary/bg) ·
   * mobile: compact bottom bar with one action and a dismiss button. Default web.
   */
  layout?: WizSelectionBarLayout;
  /** How many items are selected. Render the bar only while this is above 0. */
  count: number;
  /**
   * Figma `Count` / `Count · Inline`: the count + noun, e.g. "4 products selected".
   * Default "{count} selected". Announced politely as it changes.
   */
  countLabel?: string;
  /**
   * Clears the whole selection (web and inline). Move focus back to the list (the last-ticked
   * row) here: the bar unmounts with the selection. Without it, no Clear button is shown.
   */
  onClear?: () => void;
  /** Clear button label. Default "Clear selection". */
  clearLabel?: string;
  /** Mobile: the dismiss icon button. Without it, no dismiss button is shown. */
  onDismiss?: () => void;
  /** Mobile dismiss button's accessible name. Default "Dismiss". */
  dismissLabel?: string;
  /**
   * The batch actions: WizButtons, secondary left of the primary, primary rightmost.
   * Mobile keeps one primary action. The primary action can be a menu button: a WizButton with
   * `aria-haspopup="menu"` and `aria-expanded` that opens a WizDropdownMenu (Figma "Add to cart").
   */
  children?: ReactNode;
  /** The toolbar's accessible name. Default "Bulk actions". */
  "aria-label"?: string;
}
