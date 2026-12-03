import type { HTMLAttributes } from "react";

export type WizAvatarSize = "xs" | "sm" | "md" | "lg";
export type WizAvatarColor = "green" | "red" | "yellow" | "purple" | "blue";

export interface WizAvatarProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  "children" | "color"
> {
  /**
   * The person's full name. It is the avatar's accessible name, gives the initials when
   * `initials` isn't set, and picks a stable colour when `color` isn't set.
   */
  name?: string;
  /** Figma `Initials`: 1–2 letters. Default: from `name`. */
  initials?: string;
  /** A photo. Shows Figma Type=image; falls back to initials or the icon if it fails to load. */
  src?: string;
  /** Figma `Size`: xs 20, sm 28, md 36, lg 44. Default md. */
  size?: WizAvatarSize;
  /** Figma `Color`, initials only. Default: derived from `name`, so a person keeps one colour. */
  color?: WizAvatarColor;
  /**
   * The name is already written next to the avatar: hide the avatar from screen readers so the
   * name isn't read twice. Default false.
   */
  decorative?: boolean;
}
