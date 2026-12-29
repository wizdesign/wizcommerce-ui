import type { HTMLAttributes } from "react";

export interface WizStepperDotProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /**
   * Figma `State`: before the current step (completed), the current step (active), after it
   * (upcoming), or where a deal stopped (lost: error/main with an ×, the same in both colours).
   * Default upcoming.
   */
  state?: "upcoming" | "active" | "completed" | "lost";
  /** Figma `Color`: success = success/main, brand = primary/main. One colour per stepper. Default success. */
  color?: "success" | "brand";
}
