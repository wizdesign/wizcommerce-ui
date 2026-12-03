import type { HTMLAttributes } from "react";

export interface WizUsageMeterProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "role" | "children"
> {
  /** Credits used so far. */
  used: number;
  /** The plan allowance. */
  plan: number;
  /** The hard cap (plan + overage). The meter ends here. */
  cap: number;
  /** Usage is paused at the cap. Figma State=Paused. */
  paused?: boolean;
  /** Figma `Plan label`. Default "6,000 plan" style, from `plan`. */
  planLabel?: string;
  /** Figma `Cap label`. Default "7,200 overage cap" style, from `cap`. */
  capLabel?: string;
  /** State words shown under the track. Defaults: "Over plan", "Paused". */
  stateLabels?: { overPlan?: string; paused?: string };
  /** Overrides the read-out for screen readers. Default "6,480 of 6,000 plan credits used. Over plan. Cap 7,200." */
  valueText?: string;
}
