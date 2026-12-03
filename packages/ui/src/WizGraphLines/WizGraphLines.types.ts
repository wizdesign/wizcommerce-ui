import type { SVGAttributes } from "react";

export interface WizGraphLinesProps extends Omit<SVGAttributes<SVGSVGElement>, "children"> {
  /** Figma `Trend`: the preset line shape. Default up. */
  trend?: "up" | "flat" | "down";
  /**
   * Figma `Tone`, chosen by meaning: accent = primary/main, neutral = icon/secondary,
   * positive = icon/success, negative = icon/error. Default accent.
   */
  tone?: "accent" | "neutral" | "positive" | "negative";
}
