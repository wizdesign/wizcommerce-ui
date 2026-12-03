import type { HTMLAttributes } from "react";

export type WizCardBrandName = "visa" | "mastercard" | "rupay" | "other";

export interface WizCardBrandProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Figma `Brand`. Visa, Mastercard and RuPay show their logo; other shows `label` as text. */
  brand: WizCardBrandName;
  /** Figma `Label`: the network name for `brand="other"` (AMEX, Discover, Diners Club, JCB). */
  label?: string;
}
