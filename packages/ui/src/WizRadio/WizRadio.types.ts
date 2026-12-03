import type { InputHTMLAttributes, ReactNode } from "react";

export interface WizRadioProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> {
  /** Figma `Label text`. Leave it out (Figma Label=false) and give the radio an aria-label. */
  label?: ReactNode;
  /** Figma State=Error (unselected only): sets aria-invalid. */
  error?: boolean;
}
