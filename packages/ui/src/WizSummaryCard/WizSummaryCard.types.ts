import type { HTMLAttributes } from "react";
import type { WizBadgeColor } from "../WizBadge";

/** The legend dot's meaning. Figma fixes them: good, warning, bad. */
export type WizSummaryCardTone = "success" | "warning" | "error";

export interface WizSummaryCardLegendItem {
  /** Figma `Legend n label`: one word per part, e.g. "Paid". */
  label: string;
  /** Figma `Legend n value`: the part's amount or count, e.g. "₹4.24M". */
  value: string;
  /** The dot's colour. Default by position: success, warning, error. */
  tone?: WizSummaryCardTone;
}

export interface WizSummaryCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Figma `Title`: what the total is. It names the card for screen readers. */
  title: string;
  /** Figma `Value`: the total, in its short form, e.g. "₹202.4K". */
  value: string;
  /**
   * The total as screen readers should say it, e.g. "₹2.02 lakh". Default: `value`. The short
   * form stays on screen.
   */
  valueLabel?: string;
  /** Figma `Show badge` + Badge label: the change or a status, e.g. "12 Overdue" or "+3.5%". */
  badge?: string;
  /**
   * Badge colour. Green when the change is good, red when it isn't, whatever the direction.
   * Default neutral.
   */
  badgeColor?: WizBadgeColor;
  /** Figma `Show legend`: up to three parts the total splits into. More are ignored. */
  legend?: WizSummaryCardLegendItem[];
  /** Figma `Show footer`: one line of context, e.g. "312 confirmed · 14 unfulfilled". */
  footer?: string;
}
