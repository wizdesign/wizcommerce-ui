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
  visuallyHidden,
} from "../theme";
import type { WizSizePillProps } from "./WizSizePill.types";

const Root = styled("button", { shouldForwardProp: omitProps("on", "soldOut") })<{
  on: boolean;
  soldOut: boolean;
}>(({ theme, on, soldOut }) => ({
  ...strokeLayer(),
  ...stroke(
    theme,
    soldOut ? "border/default" : on ? "border/bold" : "border/strong",
    on ? 2 : 1,
  ),
  ...focusRing(theme, { radius: "lg" }),
  ...textStyle(theme, "Text/SM/Regular"),
  appearance: "none",
  border: 0,
  margin: 0,
  cursor: soldOut ? "default" : "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  whiteSpace: "nowrap",
  height: 36,
  padding: `0 ${space(theme, "desktop", "component/lg")}`,
  borderRadius: corner(theme, "md"),
  background: c(theme, "background/surface"),
  color: c(theme, soldOut ? "text/disabled" : "text/primary"),
  textDecoration: soldOut ? "line-through" : "none",
  transition: ease(theme, "background-color"),
  ...(on || soldOut
    ? {}
    : {
        "@media (hover: hover)": {
          "&:hover:not(:disabled)": {
            background: c(theme, "background/hover"),
            ...stroke(theme, "border/bold"),
          },
        },
        "&:active:not(:disabled)": {
          background: c(theme, "background/selected"),
          ...stroke(theme, "border/bold"),
        },
      }),
  "&:disabled": {
    cursor: "default",
    background: c(theme, "background/disabled"),
    color: c(theme, "text/disabled"),
    ...stroke(theme, "border/disabled"),
  },
  "& .sr": visuallyHidden,
}));

/** A size option on the product page. A radio: put pills in a role="radiogroup" aria-label="Size". */
export const WizSizePill = forwardRef<HTMLButtonElement, WizSizePillProps>(function WizSizePill(
  { label, selected = false, unavailable = false, type = "button", ...rest },
  ref,
) {
  const name = rest["aria-label"];
  return (
    <Root
      ref={ref}
      type={type}
      role="radio"
      aria-checked={selected}
      aria-disabled={unavailable || undefined}
      on={selected}
      soldOut={unavailable}
      {...rest}
      aria-label={name && unavailable ? `${name}, sold out` : name}
    >
      {label}
      {unavailable && !name ? <span className="sr">, sold out</span> : null}
    </Root>
  );
});
