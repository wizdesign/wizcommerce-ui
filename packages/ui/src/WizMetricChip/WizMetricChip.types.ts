import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";

/** Figma `Trend`: sets the arrow and the change colour. */
export type WizMetricChipTrend = "up" | "down" | "neutral" | "warning";

export interface WizMetricChipProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "value"
> {
  /** Figma `Label`: what's measured, e.g. "Gross revenue". One line, ends in "…". */
  label: string;
  /** Figma `Value`: the formatted figure, e.g. "₹1.36M". */
  value: string;
  /** Figma `Change`: the formatted change, e.g. "+12.4%". Leave out to hide the row. */
  change?: string;
  /**
   * What screen readers hear for the change. Default: "up 12.4%" or "down 3.2%" from `change`
   * for up and down trends, otherwise `change` as written.
   */
  changeLabel?: string;
  /** Figma `Trend`. Default up. */
  trend?: WizMetricChipTrend;
  /** Figma `State=Active`: the metric the panel below shows. One per group. */
  active?: boolean;
}

export interface WizMetricChipGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** What the chips switch between, for screen readers, e.g. "Sales metrics". */
  label: string;
  /** Two or more WizMetricChips. */
  children: ReactNode;
}
