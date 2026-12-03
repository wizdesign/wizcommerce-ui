import type { ButtonHTMLAttributes } from "react";

export interface WizFilterTabItemProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** Figma `Label`: the filter group (Quick Filters, Category, Price…). Truncates with "…". */
  label: string;
  /** Figma `Count`: how many filters in the group are applied. */
  count?: number;
  /** Figma `Applied`: the dot. Default: on when count > 0 (as the Figma doc asks). */
  applied?: boolean;
  /** Figma State=Selected: aria-selected (role="tab" in a vertical tablist). */
  selected?: boolean;
}
