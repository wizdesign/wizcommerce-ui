import type { InputHTMLAttributes } from "react";

export type WizSearchBarSize = "md" | "sm";

export interface WizSearchBarProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type" | "value" | "defaultValue"
> {
  /** Figma `Size`: md (40 px) for page headers, sm (32 px) for tables, toolbars and panels. Default md. */
  size?: WizSearchBarSize;
  /** Figma `Value`: the query, for a controlled bar. Pair it with `onValueChange`. */
  value?: string;
  /** The starting query, for an uncontrolled bar. */
  defaultValue?: string;
  /**
   * Figma `Placeholder`: say what the box searches, e.g. "Search products". Also the bar's
   * accessible name unless you pass `aria-label`.
   */
  placeholder?: string;
  /** Called with the new query as the person types, and with "" when they clear it. */
  onValueChange?: (value: string) => void;
  /** Called with the query when the person presses Enter. */
  onSearch?: (query: string) => void;
  /** Called after Clear (the button or Esc) empties the bar. */
  onClear?: () => void;
  /**
   * Figma `Image suggestion` (md only): shows the "Search by image" button and calls this when
   * it is pressed. Leave it out to hide the button.
   */
  onImageSearch?: () => void;
  /** Accessible name of the Clear button. Default "Clear search". */
  clearLabel?: string;
  /** Accessible name of the visual-search button. Default "Search by image". */
  imageSearchLabel?: string;
}
