import type { LiHTMLAttributes, ReactNode } from "react";

/** Where a step sits on the rail. */
export type WizTimelineStepPosition = "first" | "middle" | "last";

export interface WizTimelineStepProps extends Omit<
  LiHTMLAttributes<HTMLLIElement>,
  "children"
> {
  /**
   * Figma `Position`. `first` is the latest event: a filled, ringed dot and a semibold label, with
   * no line above. `middle` steps carry the history. `last` is the oldest event, with no line
   * below. Use `first` once, at the top, and `last` once, at the bottom.
   */
  position: WizTimelineStepPosition;
  /**
   * Figma `Label · First` / `· Middle` / `· Last`: what happened, then when, as one sentence,
   * in the DS date format, e.g. "Delivered on 1 Oct, 2023", the same down the rail.
   */
  label: ReactNode;
}
