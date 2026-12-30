import type { HTMLAttributes } from "react";

export interface WizPipelineStepperProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /**
   * The pipeline's stage names in order. Our own names are sentence case ("Lead", "Proposal",
   * "Quote sent"); names from a customer's CRM stay as they typed them. Figma draws five to
   * seven; trim from the end, never from the middle. Long names wrap in the label.
   */
  stages: string[];
  /** The stage the deal is in, counting from 1. Out-of-range values are clamped. */
  current: number;
  /**
   * Figma `Type=Stage Skip`: stage numbers (from 1, before `current`) the deal jumped over. They
   * draw as small filled dots instead of checks, and screen readers hear "skipped".
   */
  skipped?: number[];
  /**
   * Figma `Won`. open (default) keeps the label neutral. won turns the label success; on compact
   * every stage turns success. lost rings the current stage in error.
   */
  outcome?: "open" | "won" | "lost";
  /**
   * Figma `Type`: default has 20 px stages, 3 px connectors and the "Current stage" label
   * underneath. compact (feed cards, dense rows) has 16 px stages, 2 px connectors and no visible
   * label. Default default.
   */
  size?: "default" | "compact";
  /** The stage list's name for screen readers. Default "Pipeline". */
  label?: string;
}
