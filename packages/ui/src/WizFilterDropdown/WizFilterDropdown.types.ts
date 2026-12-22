import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { WizIconComponent } from "@wizdesign/icons";
import type {
  WizDropdownMenuCloseReason,
  WizDropdownMenuProps,
} from "../WizDropdownMenu/WizDropdownMenu.types";

/** What changed the open state: a trigger click, or one of WizDropdownMenu's close reasons. */
export type WizFilterDropdownOpenReason = "trigger" | "close" | WizDropdownMenuCloseReason;

/** WizDropdownMenu props the filter passes through. It sets open, anchor, gap and closing. */
export type WizFilterDropdownMenuProps = Omit<
  WizDropdownMenuProps,
  "open" | "anchorEl" | "onClose" | "children" | "offset"
>;

export interface WizFilterDropdownProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** Figma `Label`. Square names the filter ("Price"); Round shows the value ("Under $50"). */
  label: string;
  /** Figma `Subtext` + `Subtext text`: a second line under the label. */
  subtext?: string;
  /** Figma `Leading icon` + `Leading icon swap`. */
  leadingIcon?: WizIconComponent;
  /**
   * Figma `Trailing icon` + `Trailing icon swap`. ChevronDownIcon turns to ChevronUpIcon when
   * open.
   */
  trailingIcon?: WizIconComponent;
  /** Figma `Size`: min height sm 32 / md 40 / lg 44. Default sm. */
  size?: "sm" | "md" | "lg";
  /** Figma `Type`. Default square. */
  shape?: "square" | "round";
  /** Figma State=Selected: a filter is applied (decorative dot). */
  selected?: boolean;
  /**
   * Figma State=Open: the menu shows. Sets aria-expanded. Leave it out to let the filter keep
   * its own open state (the trigger toggles it; Escape, Tab and a click outside close it).
   */
  open?: boolean;
  /** Whether the menu starts open when `open` is left out. Default false. */
  defaultOpen?: boolean;
  /** Called when the trigger or the menu asks to open or close. */
  onOpenChange?: (open: boolean, reason: WizFilterDropdownOpenReason) => void;
  /**
   * Figma `Menu`: the rows (WizMenuItems) of the WizDropdownMenu that opens 8 px below the
   * trigger. A function gets `close`, for rows that should close the menu when picked.
   */
  children?: ReactNode | ((close: () => void) => ReactNode);
  /**
   * The rest of the WizDropdownMenu: `search`, `footer`, `header`, `layout`, `width`,
   * `placement`. The menu is named after `label` unless `label` or `header` is set here.
   */
  menuProps?: WizFilterDropdownMenuProps;
  /**
   * Any panel to show below the trigger instead of a WizDropdownMenu, e.g. a dialog of
   * checkboxes. You handle its closing. Ignored when there are `children`.
   */
  menu?: ReactNode;
}
