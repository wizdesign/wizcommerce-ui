import type { ReactNode } from "react";
import type { MenuItemProps } from "@mui/material/MenuItem";
import type { WizIconComponent } from "@wizdesign/icons";

export type WizMenuItemLeading = "none" | "icon" | "radio" | "checkbox" | "tile";
export type WizMenuItemTone = "default" | "destructive";

export interface WizMenuItemProps extends Omit<
  MenuItemProps,
  "children" | "role" | "selected" | "dense" | "divider" | "disableGutters"
> {
  /** Figma `Label`: what the item does or the value it picks. Start with a verb; one line. */
  children: ReactNode;
  /**
   * Figma `Leading`: what sits before the label. Radio and Checkbox make the item a
   * `menuitemradio` / `menuitemcheckbox` driven by `checked`. Default: Icon when `icon` is
   * given, otherwise None.
   */
  leading?: WizMenuItemLeading;
  /** Figma `Icon`: the 20 px icon (Leading=Icon) or the 16 px icon in the tile (Leading=Tile). */
  icon?: WizIconComponent;
  /** Leading=Tile only: an image for the tile instead of an icon, e.g. a product thumbnail. */
  image?: string;
  /**
   * Figma `Tile background` (Leading=Tile only): the background/muted square behind the tile.
   * Turn it off for coloured file icons and thumbnails. Default true.
   */
  tileBackground?: boolean;
  /** Leading=Radio or Checkbox: whether the option is picked. */
  checked?: boolean;
  /** Figma `Show description`: a second, smaller line under the label. Use only when needed. */
  description?: ReactNode;
  /** Figma `Show count`: a count on the right, for filter options. */
  count?: ReactNode;
  /**
   * Figma `Show chevron`: the item opens a submenu. Adds `aria-haspopup="menu"`; pass
   * `aria-expanded` while the submenu is open.
   */
  submenu?: boolean;
  /** Figma `Tone`: Destructive for remove and delete. Default "default". */
  tone?: WizMenuItemTone;
}
