"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, corner, ease, focusRing, insideStroke, omitProps } from "../theme";

import type { WizNavIconButtonProps } from "./WizNavIconButton.types";

type Size = "xs" | "sm" | "md";

// Figma Size: box, icon, corner and focus-ring radius (one step up from the corner).
const SIZES = {
  xs: { box: 24, icon: 16, r: "xs", ring: "sm" },
  sm: { box: 32, icon: 24, r: "xs", ring: "sm" },
  md: { box: 40, icon: 24, r: "sm", ring: "md" },
} as const;

const Root = styled("button", { shouldForwardProp: omitProps("size", "on") })<{
  size: Size;
  on: boolean;
}>(({ theme, size, on }) => ({
  ...(on ? insideStroke(theme, "border/bold") : { position: "relative" }),
  ...focusRing(theme, { radius: SIZES[size].ring }),
  appearance: "none",
  border: 0,
  margin: 0,
  padding: 0,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  width: SIZES[size].box,
  height: SIZES[size].box,
  borderRadius: corner(theme, SIZES[size].r),
  color: color(theme, "icon/primary"),
  background: color(theme, on ? "background/selected" : "background/surface"),
  transition: ease(theme, "background-color"),
  "@media (hover: hover)": {
    "&:hover:not(:disabled)": {
      background: color(theme, on ? "background/selected" : "background/hover"),
    },
  },
  "&:disabled": { cursor: "default", color: color(theme, "icon/disabled") },
}));

/** Icon button for navbars and toolbars. Name it with aria-label. */
export const WizNavIconButton = forwardRef<HTMLButtonElement, WizNavIconButtonProps>(
  function WizNavIconButton(
    { icon: Icon, size: sizeProp = "md", active, type = "button", ...rest },
    ref,
  ) {
    const size: Size = sizeProp in SIZES ? sizeProp : "md";
    return (
      <Root
        ref={ref}
        type={type}
        size={size}
        on={Boolean(active)}
        aria-pressed={active}
        {...rest}
      >
        <Icon size={SIZES[size].icon} />
      </Root>
    );
  },
);
