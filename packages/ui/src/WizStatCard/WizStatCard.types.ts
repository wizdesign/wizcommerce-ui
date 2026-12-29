import type { AnchorHTMLAttributes } from "react";
import type { WizIconComponent } from "@wizdesign/icons";

/** Figma `Color`: the metric's category colour. Keep one colour per metric on every screen. */
export type WizStatCardColor = "success" | "warning" | "info" | "primary" | "secondary";

export interface WizStatCardProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "children"
> {
  /** Figma `Label`: what the number counts, in two or three words. One line, ends in "…". */
  label: string;
  /** Figma `Value`: the number in its short form, e.g. "₹4.24L". Never truncates. */
  value: string;
  /**
   * The number as screen readers should say it, e.g. "₹4.24 lakh". Default: `value`. The short
   * form stays on screen.
   */
  valueLabel?: string;
  /** Figma `Icon`: the 18 px icon in the tile, as a component, e.g. `icon={CurrencyDollarIcon}`. */
  icon: WizIconComponent;
  /** Figma `Color`. Default success. */
  color?: WizStatCardColor;
  /**
   * Where the card leads: the list behind the number. With it the whole card is one link; without
   * it the card is plain text with no chevron.
   */
  href?: string;
  /** Figma `Show chevron`. Default: shown when the card is a link. */
  chevron?: boolean;
}
