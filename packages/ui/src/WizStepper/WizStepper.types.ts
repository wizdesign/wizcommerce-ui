import type { OlHTMLAttributes } from "react";

export interface WizStepperProps extends Omit<OlHTMLAttributes<HTMLOListElement>, "children"> {
  /**
   * Figma `Step 1–4 label`: one or two words naming each step's outcome, in sentence
   * case like WizButton ("Card details", "Address"). Figma has two-step and four-step flows (Step 4 off for three);
   * keep it to four steps at most.
   */
  steps: string[];
  /**
   * Figma `Current`: the step the user is on, counting from 1. Steps before it show the check,
   * steps after it stay quiet. Out-of-range values are clamped to the first or last step.
   */
  current: number;
  /**
   * The flow's name for screen readers, e.g. "Checkout". The list is announced as
   * "Checkout, step 2 of 2: Address".
   */
  label: string;
}
