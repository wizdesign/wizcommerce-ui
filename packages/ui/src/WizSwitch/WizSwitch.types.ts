import type { InputHTMLAttributes } from "react";

export interface WizSwitchProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "size"
> {
  /** Figma `Size`: sm 32 × 16, md 44 × 24. Use md on touch. Default md. */
  size?: "sm" | "md";
  /** Called with the new on/off value. */
  onCheckedChange?: (checked: boolean) => void;
}
