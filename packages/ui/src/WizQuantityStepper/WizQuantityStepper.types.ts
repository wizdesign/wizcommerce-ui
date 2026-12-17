import type { HTMLAttributes } from "react";

export interface WizQuantityStepperProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange" | "children"
> {
  /**
   * Figma `Quantity`. 0 shows State=Add (a + button); `min` shows State=Minimum (− becomes
   * delete); above `min` shows State=Default. Leave it out to let the stepper keep its own value.
   */
  value?: number;
  /** Starting value when `value` is left out. Default 0 (State=Add). */
  defaultValue?: number;
  /** Called with the new quantity: `min` on Add, ± `step`, and 0 on delete. */
  onValueChange?: (value: number) => void;
  /** The minimum order quantity. The first tap on Add adds this many. Default 1. */
  min?: number;
  /** How much + and − change the quantity, e.g. a pack size. Default 1. */
  step?: number;
  /** The most that can be added. + is disabled there. Default: no limit. */
  max?: number;
  /**
   * The product, for the buttons' names: "Add Sofa set", "Increase quantity of Sofa set",
   * "Remove Sofa set", and for announcing the new quantity.
   */
  productName: string;
  /** Figma `Size`: sm 32 (mobile) or md 40 (web). Default sm. */
  size?: "sm" | "md";
  /** Figma `Shape`: square for lists and tables, round for the PDP (md only). Default square. */
  shape?: "square" | "round";
  /** Figma State=Read-only: shows "QTY 12", e.g. on a placed order. Drawn at sm square only. */
  readOnly?: boolean;
  /** Figma `Variants added` (md square): a chip under the value, e.g. "2/8 added". */
  variantsAdded?: string;
  /** Formats the number. Default: the locale's grouping, e.g. 1,200. */
  formatValue?: (value: number) => string;
}
