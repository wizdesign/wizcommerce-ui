import type { ButtonHTMLAttributes } from "react";
import type { WizIconComponent } from "@wizdesign/icons";

export type WizButtonVariant =
  | "primary"
  | "secondary"
  | "tertiary"
  | "tertiary-neutral"
  | "error"
  | "wizpilot"
  | "wizpilot-ask"
  | "wizpilot-summarize";

export interface WizButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /**
   * Figma `Label`: a verb or verb + noun, sentence case. The accessible name.
   * Fixed on wizpilot-ask ("Ask WizPilot") and wizpilot-summarize ("Summarize with WizPilot").
   */
  label?: string;
  /**
   * Figma `Type` (named `variant` here because `type` is the HTML button type).
   * primary: main action · secondary: alternatives · tertiary: low-emphasis text action ·
   * tertiary-neutral: the same in grey, for actions that shouldn't draw the eye (a filter's Clear) ·
   * error: destructive · wizpilot*: WizPilot entry points only. Default primary.
   */
  variant?: WizButtonVariant;
  /**
   * Figma `Surface`. inverse is for dark surfaces; primary, secondary and both tertiaries only
   * (tertiary-neutral on inverse looks the same as tertiary).
   */
  surface?: "default" | "inverse";
  /** Figma `Size`: 32 / 40 / 48 px (the tertiaries and wizpilot are 24 px at every size). Default sm. */
  size?: "sm" | "md" | "lg";
  /**
   * Figma `Icon left` + `Left icon`: the icon before the label, as a component, e.g.
   * `iconLeft={PlusIcon}` with `import { PlusIcon } from "@wizdesign/icons/PlusIcon"`.
   */
  iconLeft?: WizIconComponent;
  /** Figma `Icon right` + `Right icon`: the icon after the label (menus, "next"). */
  iconRight?: WizIconComponent;
  /**
   * Figma `Icon only`: a square showing `iconLeft` (plus if none is given), label hidden.
   * `aria-label` is required.
   * Primary, secondary, tertiary, error (and wizpilot).
   */
  iconOnly?: boolean;
  /**
   * Figma State=Loading: centred spinner, label kept for width and as the name, aria-busy,
   * clicks ignored. (Hover, Pressed and Focus are CSS states, not props.)
   */
  loading?: boolean;
}
