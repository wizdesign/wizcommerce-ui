import type { ButtonHTMLAttributes } from "react";

export interface WizModeSwitchProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "onChange"
> {
  /** Figma `Mode`: false = Order mode (green, cart), true = Select mode (purple, actions). */
  checked?: boolean;
  /** Called with the new mode (true = Select). Space and Enter flip it. */
  onCheckedChange?: (checked: boolean) => void;
  /** Figma `Style`. Default filled. */
  styleVariant?: "filled" | "light";
  /** Figma `Order label`. Default "Order Mode". */
  orderLabel?: string;
  /** Figma `Select label`. Default "Select Mode". */
  selectLabel?: string;
}
