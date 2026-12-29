"use client";

import { forwardRef, useId, useState } from "react";
import { styled, useTheme } from "@mui/material/styles";
import { useForkRef } from "@mui/material/utils";
import {
  color as c,
  corner,
  ease,
  focusRing,
  omitProps,
  space,
  spaceValue,
  stroke,
  strokeLayer,
  textStyle,
} from "../theme";
import type { SpaceToken, TextStyleName } from "../theme";
import { ChevronDownIcon } from "@wizdesign/icons/ChevronDownIcon";
import { ChevronUpIcon } from "@wizdesign/icons/ChevronUpIcon";
import { WizDropdownMenu } from "../WizDropdownMenu";
import type {
  WizFilterDropdownOpenReason,
  WizFilterDropdownProps,
} from "./WizFilterDropdown.types";

type Size = "sm" | "md" | "lg";
const SIZE: Record<
  Size,
  { h: number; padY: SpaceToken; label: TextStyleName; sub: TextStyleName; icon: number }
> = {
  sm: {
    h: 32,
    padY: "component/xs",
    label: "Text/XS/Regular",
    sub: "Text/2XS/Regular",
    icon: 18,
  },
  md: {
    h: 40,
    padY: "component/sm",
    label: "Text/SM/Regular",
    sub: "Text/XS/Regular",
    icon: 20,
  },
  lg: {
    h: 44,
    padY: "component/md",
    label: "Text/SM/Regular",
    sub: "Text/XS/Regular",
    icon: 20,
  },
};

const Wrap = styled("span")({ position: "relative", display: "inline-flex", flexShrink: 0 });
const Trigger = styled("button", { shouldForwardProp: omitProps("size", "shape", "isOpen") })<{
  size: Size;
  shape: "square" | "round";
  isOpen: boolean;
}>(({ theme, size, shape, isOpen }) => {
  const s = SIZE[size] ?? SIZE.sm;
  return {
    ...strokeLayer(),
    ...stroke(theme, isOpen ? "border/bold" : "border/default"),
    ...focusRing(theme, { radius: shape === "round" ? "full" : "sm" }),
    ...textStyle(theme, s.label),
    appearance: "none",
    border: 0,
    margin: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/sm"),
    minHeight: s.h,
    boxSizing: "border-box",
    whiteSpace: "nowrap",
    padding: `${space(theme, "desktop", s.padY)} ${space(theme, "desktop", "component/md")} ${space(theme, "desktop", s.padY)} ${space(theme, "desktop", shape === "round" ? "component/md" : "component/lg")}`,
    borderRadius: shape === "round" ? corner(theme, "full") : corner(theme, "xs"),
    background: c(theme, "background/surface"),
    color: c(theme, "text/primary"),
    textAlign: "left",
    transition: ease(theme, "background-color"),
    "& .content": { display: "flex", flexDirection: "column" },
    "& .sub": { ...textStyle(theme, s.sub), color: c(theme, "text/secondary") },
    "& .dot": {
      flexShrink: 0,
      width: 6,
      height: 6,
      borderRadius: corner(theme, "full"),
      background: c(theme, "primary/dark"),
    },
    ...(isOpen
      ? {}
      : {
          "@media (hover: hover)": {
            "&:hover:not(:disabled)": { background: c(theme, "background/muted") },
          },
          "&:active:not(:disabled)": {
            background: c(theme, "background/muted"),
            ...stroke(theme, "border/bold"),
          },
        }),
    "&:disabled": {
      cursor: "default",
      background: c(theme, "background/disabled"),
      color: c(theme, "text/disabled"),
      ...stroke(theme, "border/disabled"),
      "& .sub": { color: c(theme, "text/disabled") },
    },
  };
});
const Menu = styled("div", { shouldForwardProp: omitProps("gap") })<{ gap: number }>(
  ({ theme, gap }) => ({
    position: "absolute",
    top: `calc(100% + ${gap}px)`,
    left: 0,
    zIndex: theme.zIndex.modal,
  }),
);

/**
 * A filter trigger for toolbars and filter rows: a button that opens a WizDropdownMenu
 * (aria-haspopup, aria-expanded, aria-controls). Pass the rows as children and the rest of the
 * menu (search, footer) in `menuProps`; with a search or footer the popup is a dialog and the
 * trigger says aria-haspopup="dialog". The applied dot is decorative; name the value in
 * aria-label, e.g. "Price: Under $50".
 */
export const WizFilterDropdown = forwardRef<HTMLButtonElement, WizFilterDropdownProps>(
  function WizFilterDropdown(
    {
      label,
      subtext,
      leadingIcon: LeadingIcon,
      trailingIcon,
      size = "sm",
      shape = "square",
      selected = false,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      children,
      menuProps,
      menu,
      className,
      style,
      type = "button",
      onClick,
      ...rest
    },
    ref,
  ) {
    const s = SIZE[size] ?? SIZE.sm;
    const [ownOpen, setOwnOpen] = useState(defaultOpen);
    const open = openProp ?? ownOpen;
    const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
    const buttonRef = useForkRef(ref, setAnchor);
    const menuId = useId();
    // The menu sits component/sm below the trigger. Figma places it by hand (no variable binds
    // that gap), so this follows the semantic spacing token, read once for both menu paths.
    const theme = useTheme();
    const menuGap = spaceValue(theme, "desktop", "component/sm");
    const hasRows = children != null;

    const setOpen = (next: boolean, reason: WizFilterDropdownOpenReason) => {
      if (openProp === undefined) setOwnOpen(next);
      onOpenChange?.(next, reason);
    };
    const close = () => setOpen(false, "close");
    const TrailingIcon =
      open && trailingIcon === ChevronDownIcon ? ChevronUpIcon : trailingIcon;
    return (
      <Wrap className={className} style={style}>
        <Trigger
          ref={buttonRef}
          type={type}
          size={size}
          shape={shape}
          isOpen={open}
          aria-haspopup={
            hasRows && (menuProps?.search || menuProps?.footer) ? "dialog" : "menu"
          }
          aria-expanded={open}
          aria-controls={open && hasRows ? (menuProps?.id ?? menuId) : undefined}
          onClick={(e) => {
            onClick?.(e);
            if (!e.defaultPrevented && (hasRows || menu)) setOpen(!open, "trigger");
          }}
          {...rest}
        >
          {selected ? <i className="dot" aria-hidden /> : null}
          {LeadingIcon ? <LeadingIcon size={s.icon} /> : null}
          <span className="content">
            <span>{label}</span>
            {subtext ? <span className="sub">{subtext}</span> : null}
          </span>
          {TrailingIcon ? <TrailingIcon size={s.icon} /> : null}
        </Trigger>
        {hasRows ? (
          <WizDropdownMenu
            id={menuId}
            label={label}
            {...menuProps}
            open={open}
            anchorEl={anchor}
            offset={menuGap}
            onClose={(reason) => setOpen(false, reason)}
          >
            {typeof children === "function" ? children(close) : children}
          </WizDropdownMenu>
        ) : open && menu ? (
          <Menu gap={menuGap}>{menu}</Menu>
        ) : null}
      </Wrap>
    );
  },
);
