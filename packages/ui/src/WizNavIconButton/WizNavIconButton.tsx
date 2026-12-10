"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, corner, ease, focusRing, insideStroke, omitProps } from "../theme";
import { WizIcon } from "@wizdesign/icons";
import type { WizNavIconButtonProps } from "./WizNavIconButton.types";

const Root = styled("button", { shouldForwardProp: omitProps("size", "on") })<{
  size: "sm" | "md";
  on: boolean;
}>(({ theme, size, on }) => ({
  ...(on ? insideStroke(theme, "border/bold") : { position: "relative" }),
  ...focusRing(theme, { radius: "md" }),
  appearance: "none",
  border: 0,
  margin: 0,
  padding: 0,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  width: size === "md" ? 40 : 24,
  height: size === "md" ? 40 : 24,
  borderRadius: corner(theme, "md"),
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
  function WizNavIconButton({ icon, size = "md", active, type = "button", ...rest }, ref) {
    return (
      <Root
        ref={ref}
        type={type}
        size={size}
        on={Boolean(active)}
        aria-pressed={active}
        {...rest}
      >
        <WizIcon name={icon} size={size === "md" ? 24 : 16} />
      </Root>
    );
  },
);
