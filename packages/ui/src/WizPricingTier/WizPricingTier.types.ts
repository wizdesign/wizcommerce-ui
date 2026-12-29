export interface WizPricingTierProps {
  /** Figma `Range`: the quantity range, e.g. "201–300", or "501+" for the open last tier. */
  range: string;
  /**
   * The smallest quantity this tier covers, e.g. `1000` for "1,000–1,999". The table compares the
   * cart's `quantity` with it. Without it the table reads the start from `range`, which works only
   * for plain labels like "201–300", "1,000–1,999" or "501+".
   */
  min?: number;
  /** Figma `Price`: the unit price for that range, with currency, e.g. "$11.40". */
  price: string;
  /**
   * Figma `State=Active`: the tier that applies to the quantity in the cart. Set it on exactly one
   * tier, or give the table a `quantity` and it picks the tier itself.
   */
  active?: boolean;
  /**
   * What screen readers read for the range. Defaults to the range in words: "201–300" is read as
   * "201 to 300" and "501+" as "501 or more".
   */
  rangeLabel?: string;
}
