import type { HTMLAttributes } from "react";

export interface WizStepperDotProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Figma `State`: before the current step (completed), the current step, after it. Default upcoming. */
  state?: "upcoming" | "active" | "completed";
  /** Figma `Color`: success = success/main, brand = primary/main. One colour per stepper. Default success. */
  color?: "success" | "brand";
}
