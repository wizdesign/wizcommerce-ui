"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import {
  color as c,
  corner,
  focusRing,
  omitProps,
  stroke,
  strokeLayer,
  textStyle,
} from "../theme";
import type { WizCalendarDayProps } from "./WizCalendarDay.types";

const Root = styled("button", {
  shouldForwardProp: omitProps("strong", "band", "isToday", "outside"),
})<{
  strong: boolean;
  band: boolean;
  isToday: boolean;
  outside: boolean;
}>(({ theme, strong, band, isToday, outside }) => {
  return {
    ...strokeLayer(),
    ...stroke(theme, isToday && !strong ? "border/bold" : null),
    ...focusRing(theme), // Figma State=Focus: keyboard focus, outside the cell
    ...textStyle(theme, strong ? "Text/SM/Medium" : "Text/SM/Regular"),
    appearance: "none",
    border: 0,
    margin: 0,
    padding: 0,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    background: strong
      ? c(theme, "background/bold")
      : band
        ? c(theme, "background/selected")
        : "transparent",
    color: c(theme, strong ? "text/inverse" : outside ? "text/tertiary" : "text/primary"),
    "& .dot": {
      position: "absolute",
      left: 18,
      top: 31,
      width: 4,
      height: 4,
      borderRadius: corner(theme, "full"),
      background: c(theme, "icon/inverse"),
    },
    ...(strong || band
      ? {}
      : {
          "@media (hover: hover)": {
            "&:hover:not(:disabled)": { background: c(theme, "background/hover") },
          },
        }),
    "&:disabled": { cursor: "default", color: c(theme, "text/disabled") },
    // Figma `Focused`: a 2 px focus ring inside the cell with a 2 px surface gap.
    "& .ring": {
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      boxShadow: `inset 0 0 0 2px ${c(theme, "border/focus")}, inset 0 0 0 4px ${c(theme, "background/surface")}`,
    },
  };
});

/**
 * One day in the date picker: role="gridcell" in a role="grid". The cell shows the number; the
 * name is the full date. Today gets aria-current="date"; a range selects every day in it.
 */
export const WizCalendarDay = forwardRef<HTMLButtonElement, WizCalendarDayProps>(
  function WizCalendarDay(
    {
      date,
      selected = false,
      today = false,
      range,
      outsideMonth = false,
      focused = false,
      type = "button",
      disabled,
      ...rest
    },
    ref,
  ) {
    const strong = selected || range === "start" || range === "end";
    return (
      <Root
        ref={ref}
        type={type}
        role="gridcell"
        aria-selected={strong || range === "middle"}
        aria-current={today ? "date" : undefined}
        aria-disabled={disabled || undefined}
        disabled={disabled}
        tabIndex={focused ? 0 : -1}
        strong={strong}
        band={range === "middle"}
        isToday={today}
        outside={outsideMonth}
        {...rest}
      >
        <span aria-hidden>{date}</span>
        {today && strong ? <i className="dot" aria-hidden /> : null}
        {focused ? <i className="ring" aria-hidden /> : null}
      </Root>
    );
  },
);
