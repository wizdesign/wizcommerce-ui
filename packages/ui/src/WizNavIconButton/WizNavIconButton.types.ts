import type { ButtonHTMLAttributes } from "react";
import type { WizIconComponent } from "@wiz-design/icons";

export interface WizNavIconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** The icon (Figma's nested icon swap), as a component, e.g. `icon={HeartIcon}`. */
  icon: WizIconComponent;
  /** Required: the action, e.g. "Wishlist". */
  "aria-label": string;
  /** Figma `Size`: sm 24 px, md 40 px. Default md. */
  size?: "sm" | "md";
  /** Figma State=active: the current page or a toggled-on tool. Sets aria-pressed. */
  active?: boolean;
}
