"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, corner, insideStroke, omitProps } from "../theme";
import type { PaletteToken } from "../theme";
import type { WizProgressBarProps } from "./WizProgressBar.types";

type Variant = NonNullable<WizProgressBarProps["variant"]>;
const FILL: Record<Variant, PaletteToken> = {
  default: "success/main",
  warning: "warning/dark",
  critical: "error/main",
  brand: "primary/dark",
};

const Track = styled("div", { shouldForwardProp: omitProps("size") })<{ size: "sm" | "lg" }>(
  ({ theme, size }) => ({
    ...insideStroke(theme, "border/hairline"),
    display: "flex",
    width: "100%",
    height: size === "lg" ? 8 : 4,
    overflow: "hidden",
    borderRadius: corner(theme, "full"),
    background: color(theme, "background/canvas"),
  }),
);
const Fill = styled("div", { shouldForwardProp: omitProps("variant") })<{ variant: Variant }>(
  ({ theme, variant }) => ({
    height: "100%",
    borderRadius: corner(theme, "full"),
    background: color(theme, FILL[variant] ?? FILL.default),
  }),
);

/**
 * A read-only linear progress bar. Give it a name with aria-labelledby (the visible label) or
 * aria-label; set aria-valuetext when a percent alone isn't the useful number.
 */
export const WizProgressBar = forwardRef<HTMLDivElement, WizProgressBarProps>(
  function WizProgressBar({ value, variant = "default", size = "lg", ...rest }, ref) {
    const v = Math.min(100, Math.max(0, value));
    return (
      <Track
        ref={ref}
        size={size}
        role="progressbar"
        aria-valuenow={Math.round(v)}
        aria-valuemin={0}
        aria-valuemax={100}
        {...rest}
      >
        <Fill variant={variant} style={{ width: `${v}%` }} />
      </Track>
    );
  },
);
