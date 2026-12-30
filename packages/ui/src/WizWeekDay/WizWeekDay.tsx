"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import {
  color as c,
  corner,
  focusRing,
  omitProps,
  space,
  stroke,
  strokeLayer,
  textStyle,
} from "../theme";
import type { WizWeekDayProps } from "./WizWeekDay.types";

const Root = styled("button", { shouldForwardProp: omitProps("on", "isToday") })<{
  on: boolean;
  isToday: boolean;
}>(({ theme, on, isToday }) => ({
  ...strokeLayer(),
  ...stroke(theme, isToday && !on ? "primary/main" : null),
  ...focusRing(theme, { radius: "md" }),
  appearance: "none",
  border: 0,
  margin: 0,
  cursor: "pointer",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: space(theme, "desktop", "component/xs"),
  width: 52,
  height: 60,
  boxSizing: "border-box",
  padding: `${space(theme, "desktop", "component/sm")} 0`,
  borderRadius: corner(theme, "sm"),
  background: c(theme, on ? "background/bold" : "background/surface"),
  color: c(theme, on ? "text/inverse" : "text/primary"),
  "& .weekday": {
    ...textStyle(theme, "Text/2XS/Caps"),
    color: c(theme, on ? "text/inverse" : "text/secondary"),
  },
  "& .date": textStyle(theme, "Text/MD/Semibold"),
  "& .dot": {
    position: "absolute",
    // Centred, so it stays under the date when the strip stretches its cells.
    left: "calc(50% - 2px)",
    top: 53,
    width: 4,
    height: 4,
    borderRadius: corner(theme, "full"),
    background: c(theme, "icon/inverse"),
  },
  ...(on
    ? {}
    : {
        "@media (hover: hover)": {
          "&:hover:not(:disabled)": { background: c(theme, "background/hover") },
        },
      }),
  "&:disabled": {
    cursor: "default",
    "& .weekday, & .date": { color: c(theme, "text/disabled") },
  },
}));

/**
 * A weekday + date tile for the week strip: role="option" in a role="listbox". Name it with the
 * full date; today gets aria-current="date".
 */
export const WizWeekDay = forwardRef<HTMLButtonElement, WizWeekDayProps>(function WizWeekDay(
  { weekday, date, selected = false, today = false, type = "button", disabled, ...rest },
  ref,
) {
  return (
    <Root
      ref={ref}
      type={type}
      role="option"
      aria-selected={selected}
      aria-current={today ? "date" : undefined}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      tabIndex={selected ? 0 : -1}
      on={selected}
      isToday={today}
      {...rest}
    >
      <span className="weekday" aria-hidden>
        {weekday}
      </span>
      <span className="date" aria-hidden>
        {date}
      </span>
      {today && selected ? <i className="dot" aria-hidden /> : null}
    </Root>
  );
});
