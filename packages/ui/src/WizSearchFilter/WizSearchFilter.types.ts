import type { HTMLAttributes, ReactNode } from "react";
import type { WizIconComponent } from "@wizdesign/icons";
import type {
  WizFilterDropdownMenuProps,
  WizFilterDropdownOpenReason,
} from "../WizFilterDropdown";
import type { WizSearchBarProps } from "../WizSearchBar";

export interface WizSearchFilterProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "defaultValue" | "onChange"
> {
  /** The query, for a controlled search. Pair it with `onValueChange`. */
  value?: string;
  /** The starting query, for an uncontrolled search. */
  defaultValue?: string;
  /** Called with the new query as the person types, and with "" when they clear it. */
  onValueChange?: (value: string) => void;
  /** Called with the query when the person presses Enter. */
  onSearch?: (query: string) => void;
  /** Say what the box searches, e.g. "Search orders". Also its name unless `searchProps` names it. */
  placeholder?: string;
  /** Anything else for the nested WizSearchBar (sm), e.g. `aria-label` or `onClear`. */
  searchProps?: Omit<
    WizSearchBarProps,
    "size" | "value" | "defaultValue" | "onValueChange" | "onSearch" | "placeholder"
  >;
  /**
   * Figma `Filters applied`: how many column filters are on. Above 0 it shows the brand dot and
   * names the button from `filterLabel`, e.g. "Filter columns, 2 applied".
   */
  filtersApplied?: number;
  /** The button's icon, for other toolbar actions. Default FilterIcon. */
  filterIcon?: WizIconComponent;
  /** The button's name with no filters on. Default "Filter columns". */
  filterLabel?: string;
  /** Whether the filter menu is open. Leave it out to let the component keep its own state. */
  open?: boolean;
  /** Whether the filter menu starts open, when `open` is left out. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes, with why. */
  onOpenChange?: (open: boolean, reason: WizFilterDropdownOpenReason) => void;
  /**
   * The filter menu's rows (WizMenuItem), or a function that gets `close`. Without rows the
   * button is a plain button: handle `filterButtonProps.onClick` yourself.
   */
  children?: ReactNode | ((close: () => void) => ReactNode);
  /** Menu settings: `label`, `search`, `footer`, `width`... */
  menuProps?: WizFilterDropdownMenuProps;
  /** Extra props for the filter button, e.g. `onClick`. */
  filterButtonProps?: Omit<HTMLAttributes<HTMLButtonElement>, "children">;
}
