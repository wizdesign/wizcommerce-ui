import type { HTMLAttributes, ReactNode } from "react";
import type { WizPricingTierProps } from "../WizPricingTier/WizPricingTier.types";

export interface WizPricingTableProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * Figma `Tiers`: one WizPricingTier per price break, smallest quantity first. Only
   * WizPricingTier elements (or fragments of them) count: a tier wrapped in another component is
   * ignored, with a warning in development. To build tiers in your own component, pass `tiers`.
   */
  children?: ReactNode;
  /**
   * The tiers as data, smallest quantity first: the same props as WizPricingTier. Use it instead of
   * children when the tiers come from your own components or from a server component. When set,
   * children are ignored.
   */
  tiers?: WizPricingTierProps[];
  /** The table's name for screen readers. Default "Volume pricing". */
  caption?: string;
  /**
   * The quantity in the cart. When set, the table highlights the tier whose range holds it (the
   * first tier while it is below every range) and ignores each tier's `active`. Each tier starts at
   * its `min`, or where its `range` label says when that is a plain number ("201–300",
   * "1,000–1,999", "501+"). If any tier's start can't be read, nothing is highlighted and a warning
   * is shown in development: no highlight is better than a wrong price.
   *
   * When the table is wider than its box, it scrolls the highlighted tier into view on first render
   * and whenever it changes, and otherwise leaves the scroll position alone.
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
