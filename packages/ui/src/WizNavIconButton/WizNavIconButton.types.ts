import type { ButtonHTMLAttributes } from "react";
import type { WizIconComponent } from "@wizdesign/icons";

export interface WizNavIconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** The icon (Figma's nested icon swap), as a component, e.g. `icon={HeartIcon}`. */
  icon: WizIconComponent;
  /** Required: the action, e.g. "Wishlist". */
  "aria-label": string;
  /**
   * Figma `Size`: xs 24 px (16 px icon), sm 32 px (24 px icon; table toolbars and row actions),
   * md 40 px (24 px icon). Default md. Renamed 21 Dec 2026: the old sm (24 px) is now xs.
   */
  size?: "xs" | "sm" | "md";
  /** Figma State=active: the current page or a toggled-on tool. Sets aria-pressed. */
  active?: boolean;
}
