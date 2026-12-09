import type { ReactElement } from "react";

export type WizTooltipSize = "sm" | "md" | "lg";
export type WizTooltipPlacement = "top" | "bottom" | "left" | "right";

export interface WizTooltipProps {
  /** Figma `Text`: one short hint. No links or actions. */
  text: string;
  /**
   * Figma `Size`. sm for icon buttons and dense tables, md for most hints, lg for a short
   * explanation next to body text. Default sm.
   */
  size?: WizTooltipSize;
  /** The anchor. It must be focusable (a button, link or input) and forward a ref. */
  children: ReactElement<{ "aria-label"?: string }>;
  /**
   * The tooltip is the anchor's accessible name (icon-only buttons). Don't also set an
   * aria-label with the same words. Default false: the tooltip describes the anchor.
   */
  asLabel?: boolean;
  /** Preferred side. It flips to the side with room. Default top. */
  placement?: WizTooltipPlacement;
  /** Delay before showing, in ms. Default 500. */
  delay?: number;
  /** Controlled open state. Leave it out to open on hover and focus. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface WizTooltipBubbleProps {
  text: string;
  size?: WizTooltipSize;
}
