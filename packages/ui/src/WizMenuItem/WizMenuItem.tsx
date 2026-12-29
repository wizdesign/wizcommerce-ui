"use client";

import { forwardRef } from "react";
import MenuItem from "@mui/material/MenuItem";
import { styled } from "@mui/material/styles";
import { CheckIcon } from "@wizdesign/icons/CheckIcon";
import { ChevronRightIcon } from "@wizdesign/icons/ChevronRightIcon";
import { color as c, corner, ease, omitProps, space, textStyle } from "../theme";
import type { PaletteToken } from "../theme";
import type {
  WizMenuItemLeading,
  WizMenuItemProps,
  WizMenuItemTone,
} from "./WizMenuItem.types";

const LEADINGS = ["none", "icon", "radio", "checkbox", "tile"] as const;
const ring = (w: number, token: string) => `inset 0 0 0 ${w}px ${token}`;

const Root = styled(MenuItem, { shouldForwardProp: omitProps("leading", "tone") })<{
  leading: WizMenuItemLeading;
  tone: WizMenuItemTone;
}>(({ theme, leading, tone }) => {
  const danger = tone === "destructive";
  const tile = leading === "tile";
  const tok = (t: PaletteToken) => c(theme, t);
  return {
    // Reset MUI's MenuItem look; only its behaviour (roles, roving focus) is used.
    ...textStyle(theme, "Text/SM/Regular"),
    position: "relative",
    display: "flex",
    alignItems: tile ? "flex-start" : "center",
    gap: space(theme, "desktop", "component/xl"),
    minHeight: 0,
    width: "100%",
    padding: tile
      ? space(theme, "desktop", "component/md")
      : `${leading === "checkbox" ? space(theme, "desktop", "component/md") : space(theme, "desktop", "component/sm")} ${space(theme, "desktop", "component/lg")}`,
    background: "transparent",
    color: tok(danger ? "error/main" : "text/primary"),
    whiteSpace: "normal",
    transition: ease(theme, "background-color"),
    "&:hover": { background: "transparent" },
    "&.Mui-selected, &.Mui-selected:hover, &.Mui-focusVisible": { background: "transparent" },
    // Figma Hover: pointer only.
    "@media (hover: hover)": {
      "&:hover:not(.Mui-disabled), &.Mui-selected:hover:not(.Mui-disabled)": {
        background: tok("background/hover"),
      },
    },
    // Figma Focus: a 2 px border/focus ring inside the item, so the menu doesn't clip it.
    "&:focus-visible::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: corner(theme, "sm"),
      boxShadow: ring(2, tok("border/focus")),
      pointerEvents: "none",
    },
    "&.Mui-disabled": { opacity: 1, color: tok("text/disabled") },
    "& .content": {
      flex: 1,
      minWidth: 0,
      display: "flex",
      alignItems: "center",
      gap:
        leading === "checkbox"
          ? space(theme, "desktop", "component/xs")
          : space(theme, "desktop", "component/md"),
    },
    "& .text": {
      flex: 1,
      minWidth: 0,
      display: "flex",
      flexDirection: "column",
      gap: space(theme, "desktop", "component/xs"),
    },
    "& .description, & .count": {
      ...textStyle(theme, "Text/XS/Regular"),
      color: tok("text/secondary"),
    },
    "& .count": { flexShrink: 0, alignSelf: "center" },
    "& .icon, & .chevron": {
      flexShrink: 0,
      color: tok(danger ? "icon/error" : "icon/secondary"),
    },
    "& .chevron": { color: tok("icon/secondary"), alignSelf: "center" },
    "&.Mui-disabled .description, &.Mui-disabled .count": { color: tok("text/disabled") },
    "&.Mui-disabled .icon, &.Mui-disabled .chevron, &.Mui-disabled .tile": {
      color: tok("icon/disabled"),
    },
    // Radio and checkbox are drawn here, not with WizRadio / WizCheckbox: the item itself is the
    // menuitemradio / menuitemcheckbox, so a nested input would be a second, conflicting control.
    "& .radio, & .checkbox": { position: "relative", flexShrink: 0 },
    "& .radio": { width: 24, height: 24 },
    "& .radio::before": {
      content: '""',
      position: "absolute",
      inset: 4,
      borderRadius: corner(theme, "full"),
      boxShadow: ring(1.5, tok("border/strong")),
    },
    "&.Mui-selected .radio::before": { boxShadow: ring(5, tok("primary/main")) },
    "&.Mui-disabled .radio::before": {
      boxShadow: ring(1.5, tok("border/disabled")),
      opacity: 0.5,
    },
    "&.Mui-disabled.Mui-selected .radio::before": {
      boxShadow: ring(5, tok("background/disabled")),
      opacity: 1,
    },
    "& .checkbox": { width: 28, height: 28 },
    "& .box": {
      position: "absolute",
      inset: 4,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: corner(theme, "sm"),
      background: tok("background/surface"),
      boxShadow: ring(1.5, tok("icon/secondary")),
      color: tok("icon/inverse"),
    },
    "& .box > svg": { display: "none" },
    "&.Mui-selected .box": { background: tok("primary/main"), boxShadow: "none" },
    "&.Mui-selected .box > svg": { display: "block" },
    "&.Mui-disabled .box": {
      background: tok("background/muted"),
      boxShadow: ring(1.5, tok("border/disabled")),
    },
    "&.Mui-disabled.Mui-selected .box": {
      background: tok("background/disabled"),
      boxShadow: "none",
    },
    "& .tile": {
      flexShrink: 0,
      width: 32,
      height: 32,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
      borderRadius: corner(theme, "md"),
      background: tok("background/muted"),
      color: tok(danger ? "icon/error" : "icon/primary"),
    },
    "& .tile.bare": { background: "none" },
    "& .tile > .photo": { width: "100%", height: "100%", objectFit: "cover" },
  };
});

/**
 * Figma `WizMenuItem`: one row in a menu — an action, a choice or a filter value. Built on MUI's
 * `MenuItem` for the WAI-ARIA menu behaviour (roving focus, arrow keys, typeahead), so it must sit
 * inside a `MenuList` (WizDropdownMenu provides one). Leading=Radio / Checkbox make it a
 * `menuitemradio` / `menuitemcheckbox` with `aria-checked` from `checked`.
 */
export const WizMenuItem = forwardRef<HTMLLIElement, WizMenuItemProps>(function WizMenuItem(
  {
    children,
    leading: leadingProp,
    icon: Icon,
    image,
    checked = false,
    description,
    count,
    submenu = false,
    tileBackground = true,
    tone: toneProp = "default",
    ...rest
  },
  ref,
) {
  const fallback: WizMenuItemLeading = Icon ? "icon" : "none";
  const leading = leadingProp && LEADINGS.includes(leadingProp) ? leadingProp : fallback;
  const tone: WizMenuItemTone = toneProp === "destructive" ? "destructive" : "default";
  const checkable = leading === "radio" || leading === "checkbox";
  const role =
    leading === "radio"
      ? "menuitemradio"
      : leading === "checkbox"
        ? "menuitemcheckbox"
        : "menuitem";

  return (
    <Root
      ref={ref}
      role={role}
      selected={checkable && checked}
      disableRipple
      leading={leading}
      tone={tone}
      {...(submenu ? { "aria-haspopup": "menu" as const } : {})}
      {...rest}
    >
      <span className="content">
        {leading === "icon" && Icon ? <Icon className="icon" size={20} /> : null}
        {leading === "radio" ? <span className="radio" aria-hidden /> : null}
        {leading === "checkbox" ? (
          <span className="checkbox" aria-hidden>
            <span className="box">
              <CheckIcon size={16} />
            </span>
          </span>
        ) : null}
        {leading === "tile" ? (
          <span className={tileBackground ? "tile" : "tile bare"} aria-hidden>
            {image ? (
              <img className="photo" src={image} alt="" />
            ) : Icon ? (
              <Icon size={16} />
            ) : null}
          </span>
        ) : null}
        <span className="text">
          <span className="label">{children}</span>
          {description ? <span className="description">{description}</span> : null}
        </span>
      </span>
      {count !== undefined && count !== null ? <span className="count">{count}</span> : null}
      {submenu ? <ChevronRightIcon className="chevron" size={24} /> : null}
    </Root>
  );
});
