"use client";

import { forwardRef, useId, useState } from "react";
import { styled } from "@mui/material/styles";
import { CartIcon } from "@wizdesign/icons/CartIcon";
import { ChevronDownIcon } from "@wizdesign/icons/ChevronDownIcon";
import { ChevronUpIcon } from "@wizdesign/icons/ChevronUpIcon";
import { color as c, corner, ease, focusRing, omitProps, space, textStyle } from "../theme";
import { WizDropdownMenu } from "../WizDropdownMenu";
import type { WizFilterDropdownOpenReason } from "../WizFilterDropdown";
import type { WizMultiCartButtonProps } from "./WizMultiCartButton.types";

const Root = styled("div", { shouldForwardProp: omitProps("isOpen") })<{ isOpen: boolean }>(
  ({ theme, isOpen }) => ({
    display: "inline-flex",
    alignItems: "stretch",
    boxSizing: "border-box",
    verticalAlign: "middle",
    flexShrink: 0,
    height: 40,
    // Figma counts the 1 px edge in the layout: 1 + 12 | icon | 8 · divider · 8 | icon | 8 + 1.
    border: `1px solid ${c(theme, isOpen ? "border/strong" : "border/default")}`,
    borderRadius: corner(theme, "xs"),
    color: c(theme, "icon/primary"),
    background: c(theme, isOpen ? "background/selected" : "background/surface"),
    transition: ease(theme, "background-color", "border-color"),
    ...(isOpen
      ? {}
      : {
          "@media (hover: hover)": {
            "&:hover": { background: c(theme, "background/hover") },
          },
        }),
    "& > button": {
      ...focusRing(theme, { radius: "xs" }),
      appearance: "none",
      border: 0,
      margin: 0,
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      cursor: "pointer",
      color: "inherit",
      background: "transparent",
      borderRadius: corner(theme, "xs"),
    },
    "& > .cart": {
      padding: `0 ${space(theme, "desktop", "component/sm")} 0 ${space(theme, "desktop", "component/md")}`,
    },
    "& > .switch": { padding: `0 ${space(theme, "desktop", "component/sm")}` },
    "& > .divider": { width: 1, flexShrink: 0, background: c(theme, "border/default") },
    // Figma: a 16 px pill on the cart's top-right corner, touching the inner edge.
    "& .badge": {
      ...textStyle(theme, "Text/XS/Semibold"),
      position: "absolute",
      top: 0,
      left: 27,
      boxSizing: "border-box",
      minWidth: 16,
      height: 16,
      padding: `0 ${space(theme, "desktop", "component/xs")}`,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: corner(theme, "md"),
      background: c(theme, "background/bold"),
      color: c(theme, "text/inverse"),
      pointerEvents: "none",
    },
  }),
);

/**
 * Figma `WizMultiCartButton`: the store-header control for reps with several carts open, one
 * per customer. Two buttons split by a divider: the cart half opens the active cart, the chevron
 * half opens the cart switcher (a menu of carts). The count badge is folded into the cart
 * button's name.
 */
export const WizMultiCartButton = forwardRef<HTMLDivElement, WizMultiCartButtonProps>(
  function WizMultiCartButton(
    {
      count,
      onOpenCart,
      cartLabel = "Open cart",
      switchLabel = "Switch cart",
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      children,
      menuProps,
      ...rest
    },
    ref,
  ) {
    const [ownOpen, setOwnOpen] = useState(defaultOpen);
    const open = openProp ?? ownOpen;
    const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
    const menuId = useId();
    const hasRows = children != null;
    const shown = count != null && count > 0 ? (count > 9 ? "9+" : String(count)) : null;

    const setOpen = (next: boolean, reason: WizFilterDropdownOpenReason) => {
      if (openProp === undefined) setOwnOpen(next);
      onOpenChange?.(next, reason);
    };
    const close = () => setOpen(false, "close");
    // With no rows there is no menu: the chevron is a plain button that only reports the press.
    // The open look still follows a controlled `open`, for an app that draws its own switcher.
    const Chevron = open ? ChevronUpIcon : ChevronDownIcon;

    return (
      <>
        <Root ref={ref} isOpen={open} {...rest}>
          <button
            type="button"
            className="cart"
            aria-label={shown ? `${cartLabel}, ${count} carts open` : cartLabel}
            onClick={onOpenCart}
          >
            <CartIcon size={24} />
            {shown ? (
              <span className="badge" aria-hidden>
                {shown}
              </span>
            ) : null}
          </button>
          <span className="divider" aria-hidden />
          <button
            ref={setTrigger}
            type="button"
            className="switch"
            aria-label={switchLabel}
            // With a search or footer the popup is a dialog holding the menu.
            aria-haspopup={
              hasRows ? (menuProps?.search || menuProps?.footer ? "dialog" : "menu") : undefined
            }
            aria-expanded={hasRows ? open : undefined}
            aria-controls={open && hasRows ? (menuProps?.id ?? menuId) : undefined}
            onClick={() =>
              hasRows ? setOpen(!open, "trigger") : onOpenChange?.(true, "trigger")
            }
          >
            <Chevron size={24} />
          </button>
        </Root>
        {hasRows ? (
          <WizDropdownMenu
            id={menuId}
            label={switchLabel}
            placement="bottom-end"
            {...menuProps}
            open={open}
            // Anchored to the chevron so closing returns focus to it; bottom-end lines the menu up
            // with the control's right edge.
            anchorEl={trigger}
            onClose={(reason) => setOpen(false, reason)}
          >
            {typeof children === "function" ? children(close) : children}
          </WizDropdownMenu>
        ) : null}
      </>
    );
  },
);
