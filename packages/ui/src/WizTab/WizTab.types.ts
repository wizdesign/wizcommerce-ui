import type { ButtonHTMLAttributes } from "react";
import type { WizIconComponent } from "@wiz-design/icons";

export type WizTabVariant =
  | "chip"
  | "underline"
  | "chip-rounded"
  | "chip-square"
  | "segment"
  | "segment-icon"
  | "segment-small";

export interface WizTabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Figma `Label`. On segment-icon it becomes the aria-label. */
  label: string;
  /** Figma `Type`. Default chip. */
  variant?: WizTabVariant;
  /** Figma State=Active: aria-selected, and the tab's tabIndex is 0 (roving tabindex). */
  selected?: boolean;
  /** Figma `Count` for the notification badge, e.g. "3". */
  count?: string;
  /** Figma `Red Notification` / `Grey Notification`: shows `count` in a red or grey badge. */
  notification?: "red" | "grey";
  /** Figma `Chevron`. */
  showChevron?: boolean;
  /** The icon on segment-icon tabs, as a component. Default ListViewIcon. */
  icon?: WizIconComponent;
}
