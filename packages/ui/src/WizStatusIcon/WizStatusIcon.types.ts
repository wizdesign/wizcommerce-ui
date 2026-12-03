import type { HTMLAttributes } from "react";

export interface WizStatusIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Figma `State`. Default success. Always pair it with a text label. */
  state?: "loading" | "success" | "error";
  /**
   * Not in Figma: the name screen readers read when there is no visible label
   * (e.g. "Sync failed"). Leave it out when a visible label sits next to the icon.
   */
  label?: string;
}
