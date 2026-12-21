import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import type {
  WizFilterDropdownMenuProps,
  WizFilterDropdownOpenReason,
} from "../WizFilterDropdown";

export interface WizMultiCartButtonProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "onClick"
> {
  /**
   * Figma `Count` and `Show count`: how many carts are open, shown in the badge. Over 9 it shows
   * "9+". Leave it out (or 0) to hide the badge, e.g. when only one cart is open.
   */
  count?: number;
  /** Called when the cart half is pressed: open the active cart. */
  onOpenCart?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Name of the cart half. Default "Open cart"; the count is added: "Open cart, 3 carts open". */
  cartLabel?: string;
  /** Name of the chevron half, which opens the switcher. Default "Switch cart". */
  switchLabel?: string;
  /** Whether the cart switcher is open. Leave it out to let the component keep its own state. */
  open?: boolean;
  /** Whether the switcher starts open, when `open` is left out. */
  defaultOpen?: boolean;
  /** Called when the switcher opens or closes, with why. */
  onOpenChange?: (open: boolean, reason: WizFilterDropdownOpenReason) => void;
  /**
   * The switcher's rows, one WizMenuItem per cart, or a function that gets `close`. Without
   * rows the chevron is a plain button: no menu, and a press only calls `onOpenChange(true)`.
   */
  children?: ReactNode | ((close: () => void) => ReactNode);
  /** Switcher menu settings: `label`, `search`, `footer`, `width`... */
  menuProps?: WizFilterDropdownMenuProps;
}
