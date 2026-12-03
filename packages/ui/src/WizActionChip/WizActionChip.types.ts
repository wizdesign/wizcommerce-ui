import type { ButtonHTMLAttributes } from "react";

export type WizActionChipAction = "view-similar" | "add-note" | "variants";

export interface WizActionChipProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** Figma `Action`: picks the icon (view-similar, note-add, plus) and the default label. */
  action: WizActionChipAction;
  /**
   * Figma `View similar label` / `Add note label` / `Variants label`.
   * Defaults: "View similar", "Add note", "3 variants". On icon-only it becomes the aria-label.
   */
  label?: string;
  /** Figma `Size`: sm 24 px, md 32 px. Default sm. */
  size?: "sm" | "md";
  /** Figma State=Selected: the chip's panel is open. Sets aria-expanded. */
  selected?: boolean;
  /** Figma `Leading Icon`. Default true. */
  leadingIcon?: boolean;
  /** Figma `Trailing Icon`: a chevron when the chip opens a panel. Default false. */
  trailingIcon?: boolean;
  /** Figma `Icon Only`: 32 × 32, the label becomes the accessible name. */
  iconOnly?: boolean;
}
