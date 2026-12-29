"use client";

import type { WizPricingTierProps } from "./WizPricingTier.types";

/**
 * One quantity tier in a WizPricingTable: the range and its unit price. It only describes the
 * tier: put it inside WizPricingTable, which lays the tiers out as one table. On its own it
 * renders nothing.
 */
const describe: (props: WizPricingTierProps) => null = () => null;

export const WizPricingTier = Object.assign(describe, {
  /** Lets WizPricingTable recognise a tier even when two copies of this module are loaded. */
  wizPricingTier: true as const,
});
