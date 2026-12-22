import type { HTMLAttributes } from "react";
import type { WizIconComponent } from "@wizdesign/icons";

export interface WizViewToggleItem {
  /** What `value` and `onValueChange` use, e.g. "grid". */
  value: string;
  /** The item's text. On the icon type it is the button's name ("Grid view"), not shown. */
  label: string;
  /** The icon on the icon type, as a component, e.g. LayoutGridIcon. */
  icon?: WizIconComponent;
  /** WizTab `Count`, shown in a badge when `notification` is set. */
  count?: string;
  /** WizTab `Red Notification` / `Grey Notification`. */
  notification?: "red" | "grey";
  disabled?: boolean;
}

export interface WizViewToggleProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange" | "children"
> {
  /** The views, left to right: 2 or more. Add views while every label fits on one line; past that, use a dropdown. */
  items: WizViewToggleItem[];
  /** The pressed item's `value`. Leave it out to let the toggle keep its own. */
  value?: string;
  /** The first pressed item when `value` is left out. Default: the first item. */
  defaultValue?: string;
  /** Called with the item's `value` when someone presses another item. */
  onValueChange?: (value: string) => void;
  /**
   * Figma `Type`: `icon` (icon-only items on a muted track), `text` (labels on a muted track) or
   * `segmented` (labels on a darker track with gaps). Default icon.
   */
  type?: "icon" | "text" | "segmented";
  /** Figma `Size`: md 40 or sm 32. Default md. */
  size?: "md" | "sm";
  /** Names the group, e.g. "View" or "Order status". Required by screen readers. */
  "aria-label": string;
}
