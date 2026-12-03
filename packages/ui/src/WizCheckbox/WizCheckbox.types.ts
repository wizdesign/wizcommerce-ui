import type { InputHTMLAttributes, ReactNode } from "react";

export interface WizCheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size" | "color"
> {
  /** Figma `Label text`. Leave it out (Figma Label=false) and give the box an aria-label. */
  label?: ReactNode;
  /** Figma Checked=Indeterminate: some of a group is checked. */
  indeterminate?: boolean;
  /** Figma State=Error: sets aria-invalid; say what's wrong next to it. */
  error?: boolean;
  /** Figma `Color`: the checked fill, orange (primary/main) or black (background/bold). Default orange. */
  color?: "orange" | "black";
  /** Called with the new checked value. */
  onCheckedChange?: (checked: boolean) => void;
}
