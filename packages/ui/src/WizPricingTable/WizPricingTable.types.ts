import type { HTMLAttributes, ReactNode } from "react";

export interface WizPricingTableProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Figma `Tiers`: one WizPricingTier per price break, smallest quantity first. */
  children?: ReactNode;
  /** The table's name for screen readers. Default "Volume pricing". */
  caption?: string;
  /**
   * The quantity in the cart. When set, the table highlights the tier whose range holds it (the
   * first tier while it is below every range) and ignores each tier's `active`.
   */
  quantity?: number;
  /** Read after the active tier's price. Default "your price". */
  activeLabel?: string;
  /**
   * What a polite live region says when the active tier changes after the first render, e.g.
   * "Now $11.40 each". Pass `false` to say nothing.
   */
  announce?: ((price: string) => string) | false;
}
