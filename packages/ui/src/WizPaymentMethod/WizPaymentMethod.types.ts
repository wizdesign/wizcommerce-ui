import type { ChangeEvent, InputHTMLAttributes, LabelHTMLAttributes } from "react";
import type { WizCardBrandName } from "../WizCardBrand";

export interface WizPaymentMethodProps extends Omit<
  LabelHTMLAttributes<HTMLLabelElement>,
  "onChange" | "children"
> {
  /** The card's last four digits. Never pass more of the card number. */
  last4: string;
  /** The network, shown as its logo by WizCardBrand. */
  brand: WizCardBrandName;
  /** The network name for `brand="other"`: "AMEX", "Discover", "Diners Club", "JCB". */
  brandLabel?: string;
  /** Figma `Card`: the visible text. Default "Ending in {last4}". */
  label?: string;
  /**
   * The radio group's name. With it the row is a radio option (click or arrow keys pick it);
   * without it the row is read-only, for showing which card an order was charged to.
   */
  name?: string;
  /** The radio's value. Default `last4`. */
  value?: string;
  /** Figma State=Selected: the card that will be charged. */
  checked?: boolean;
  /** Called when this card is picked. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Props for the hidden radio input (id, required, disabled…). */
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
}
