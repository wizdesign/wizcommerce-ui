"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import {
  color as c,
  corner,
  ease,
  focusRing,
  omitProps,
  space,
  stroke,
  strokeLayer,
  textStyle,
} from "../theme";
import type { PaletteToken } from "../theme";
import { ActionsIcon } from "../icons/generated/ActionsIcon";
import { CartIcon } from "../icons/generated/CartIcon";
import type { WizModeSwitchProps } from "./WizModeSwitch.types";

// [track fill, label, knob outline, knob icon] per mode and style, from the Figma variants.
const LOOK: Record<string, [PaletteToken, PaletteToken, PaletteToken | null, PaletteToken]> = {
  "order-filled": ["success/main", "success/on", null, "icon/success"],
  "select-filled": ["secondary/main", "text/inverse", null, "secondary/main"],
  "order-light": ["success/bg", "success/text", "success/dark", "success/dark"],
  "select-light": ["secondary/bg", "secondary/dark", "secondary/dark", "secondary/main"],
};

const Root = styled("button", { shouldForwardProp: omitProps("select", "light") })<{
  select: boolean;
  light: boolean;
}>(({ theme, select, light }) => {
  const [track, label, knobLine, knobIcon] =
    LOOK[`${select ? "select" : "order"}-${light ? "light" : "filled"}`]!;
  return {
    ...focusRing(theme, { radius: "full" }),
    ...textStyle(theme, "Text/XS/Semibold"),
    appearance: "none",
    border: 0,
    margin: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    flexDirection: select ? "row-reverse" : "row",
    gap: space(theme, "desktop", "component/xs"),
    height: 36,
    boxSizing: "border-box",
    whiteSpace: "nowrap",
    // 4 px on the knob side, 12 px on the label side.
    padding: select ? `4px 12px 4px 4px` : `4px 4px 4px 12px`,
    borderRadius: corner(theme, "full"),
    background: c(theme, track),
    color: c(theme, label),
    isolation: "isolate",
    transition: ease(theme, "background-color", "color"),
    "& .knob": {
      ...strokeLayer(),
      ...stroke(theme, knobLine),
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: 28,
      height: 28,
      flexShrink: 0,
      borderRadius: corner(theme, "full"),
      background: c(theme, "background/surface"),
      color: c(theme, knobIcon),
    },
    // Hover / pressed halo: 4 px around the knob, under it.
    "& .knob::before": {
      content: '""',
      position: "absolute",
      inset: -4,
      borderRadius: "inherit",
      zIndex: -1,
    },
    "@media (hover: hover)": {
      "&:hover:not(:disabled) .knob::before": { background: c(theme, "background/hover") },
    },
    "&:active:not(:disabled) .knob::before": { background: c(theme, "background/selected") },
    "&:disabled": {
      cursor: "default",
      background: c(theme, "background/disabled"),
      color: c(theme, "text/disabled"),
      "& .knob": { ...stroke(theme, null), color: c(theme, "icon/disabled") },
    },
  };
});

/**
 * Toggles WizOrder between Order mode and Select mode: <button role="switch" aria-checked>,
 * checked = Select mode. Its name stays "Select mode"; the visible label shows the current mode.
 */
export const WizModeSwitch = forwardRef<HTMLButtonElement, WizModeSwitchProps>(
  function WizModeSwitch(
    {
      checked = false,
      onCheckedChange,
      styleVariant = "filled",
      orderLabel = "Order Mode",
      selectLabel = "Select Mode",
      onClick,
      type = "button",
      ...rest
    },
    ref,
  ) {
    return (
      <Root
        ref={ref}
        type={type}
        role="switch"
        aria-checked={checked}
        aria-label="Select mode"
        select={checked}
        light={styleVariant === "light"}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) onCheckedChange?.(!checked);
        }}
        {...rest}
      >
        <span aria-hidden>{checked ? selectLabel : orderLabel}</span>
        <span className="knob" aria-hidden>
          {checked ? <ActionsIcon size={18} /> : <CartIcon size={18} />}
        </span>
      </Root>
    );
  },
);
