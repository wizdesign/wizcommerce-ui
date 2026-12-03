import type { ButtonHTMLAttributes } from "react";

export interface WizSizePillProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** Figma `Label`, e.g. 8′ × 10′. Give an aria-label that reads well ("8 by 10 feet"). */
  label: string;
  /** Figma State=Selected: aria-checked (each pill is a radio in a role="radiogroup"). */
  selected?: boolean;
  /** Figma State=Unavailable: sold out. Struck through, aria-disabled, "sold out" added to the name. */
  unavailable?: boolean;
}
