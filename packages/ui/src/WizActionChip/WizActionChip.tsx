"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import {
  color as c,
  corner,
  ease,
  focusRing,
  omitProps,
  shadow,
  space,
  textStyle,
} from "../theme";
import type { WizIconComponent } from "@wizdesign/icons";
import { ChevronDownIcon } from "@wizdesign/icons/ChevronDownIcon";
import { NoteAddIcon } from "@wizdesign/icons/NoteAddIcon";
import { PlusIcon } from "@wizdesign/icons/PlusIcon";
import { CardsIcon } from "@wizdesign/icons/CardsIcon";
import type { WizActionChipAction, WizActionChipProps } from "./WizActionChip.types";

const ACTION: Record<WizActionChipAction, { Icon: WizIconComponent; label: string }> = {
  "view-similar": { Icon: CardsIcon, label: "View similar" },
  "add-note": { Icon: NoteAddIcon, label: "Add note" },
  variants: { Icon: PlusIcon, label: "3 variants" },
};

const line = (color: string) => `inset 0 0 0 1px ${color}, `;

const Root = styled("button", { shouldForwardProp: omitProps("size", "square", "on") })<{
  size: "sm" | "md";
  square: boolean;
  on: boolean;
}>(({ theme, size, square, on }) => ({
  ...focusRing(theme, { radius: "full" }),
  ...textStyle(theme, size === "sm" ? "Text/XS/Medium" : "Text/SM/Medium"),
  appearance: "none",
  border: 0,
  margin: 0,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  gap: space(theme, "desktop", "component/xs"),
  height: square ? 32 : size === "sm" ? 24 : 32,
  width: square ? 32 : "auto",
  padding: square
    ? space(theme, "desktop", "component/sm")
    : `${space(theme, "desktop", "component/xs")} ${space(theme, "desktop", size === "sm" ? "component/sm" : "component/md")}`,
  borderRadius: corner(theme, "full"),
  color: c(theme, "text/primary"),
  background: c(theme, on ? "primary/bg" : "background/surface"),
  boxShadow: line(c(theme, on ? "primary/dark" : "border/strong")) + shadow(theme, "2"),
  transition: ease(theme, "background-color", "box-shadow"),
  "@media (hover: hover)": {
    "&:hover:not(:disabled)": on ? {} : { background: c(theme, "background/muted") },
  },
  "&:active:not(:disabled)": on ? {} : { background: c(theme, "background/selected") },
  "&:disabled": {
    cursor: "default",
    color: c(theme, "text/disabled"),
    background: c(theme, "background/muted"),
    boxShadow: line(c(theme, "border/disabled")) + shadow(theme, "2"),
  },
}));

/** A chip that opens a related action on a product or line. A native button. */
export const WizActionChip = forwardRef<HTMLButtonElement, WizActionChipProps>(
  function WizActionChip(
    {
      action,
      icon,
      label,
      size = "sm",
      selected,
      leadingIcon = true,
      trailingIcon = false,
      iconOnly = false,
      type = "button",
      ...rest
    },
    ref,
  ) {
    const a = ACTION[action] ?? ACTION["view-similar"];
    const Icon = icon ?? a.Icon;
    const text = label ?? a.label;
    return (
      <Root
        ref={ref}
        type={type}
        size={size}
        square={iconOnly}
        on={Boolean(selected)}
        aria-expanded={selected}
        aria-label={iconOnly ? text : undefined}
        {...rest}
      >
        {iconOnly || leadingIcon ? <Icon size={16} /> : null}
        {iconOnly ? null : text}
        {!iconOnly && trailingIcon ? <ChevronDownIcon size={16} /> : null}
      </Root>
    );
  },
);
