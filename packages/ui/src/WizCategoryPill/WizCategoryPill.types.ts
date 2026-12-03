import type { ButtonHTMLAttributes } from "react";

export interface WizCategoryPillProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "color"
> {
  /** Figma `Label`: one category or filter value. */
  label: string;
  /** Figma `Count`, e.g. "(30,269)". Shown when `showCount` is on. */
  count?: string;
  /** Figma `Show count`. Default false. */
  showCount?: boolean;
  /**
   * Figma State=Selected. With the default role it sets aria-pressed (several choices); pass
   * role="radio" inside a role="radiogroup" for one choice and it sets aria-checked.
   */
  selected?: boolean;
  /** Figma `Shape`. Default round. */
  shape?: "round" | "square";
  /** Figma `Color`: only changes the Selected look (white: grey fill · black: black fill). */
  color?: "white" | "black";
  /**
   * Figma `Cross Button`: shows the remove (×) button, its own button named
   * "Remove {label}", next to the pill's main button.
   */
  onRemove?: () => void;
}
