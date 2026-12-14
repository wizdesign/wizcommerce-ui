import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { WizIconComponent } from "@wiz-design/icons";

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
  /** Figma State=Open: the menu shows. Sets aria-expanded. */
  open?: boolean;
  /**
   * Figma `Menu`: what opens below the trigger, normally a WizDropdownMenu (role="menu").
   * WizDropdownMenu is a Phase 3 molecule; until then pass any element.
   */
  menu?: ReactNode;
}
