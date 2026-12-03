import type { HTMLAttributes } from "react";

export interface WizProgressBarProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "role" | "aria-valuenow" | "children"
> {
  /** How much is done, 0–100. In Figma this is the track's right padding. */
  value: number;
  /**
   * Figma `Variant`: fill colour. default = success/main, warning = warning/dark,
   * critical = error/main, brand = primary/dark. Warning and Critical need words next to them.
   */
  variant?: "default" | "warning" | "critical" | "brand";
  /** Figma `Size`: sm is 4 px tall, lg 8 px. Default lg. */
  size?: "sm" | "lg";
}
