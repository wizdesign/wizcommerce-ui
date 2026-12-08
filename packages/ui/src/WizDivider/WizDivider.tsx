"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, omitProps } from "../theme";
import type { WizDividerProps } from "./WizDivider.types";

const Line = styled("hr", { shouldForwardProp: omitProps("orientation") })<{
  orientation: "horizontal" | "vertical";
}>(({ theme, orientation }) => ({
  margin: 0,
  border: 0,
  flexShrink: 0,
  background: color(theme, "border/hairline"),
  alignSelf: "stretch",
  ...(orientation === "horizontal"
    ? { height: 1, width: "100%" }
    : { width: 1, height: "auto" }),
}));

/** A 1 px line that separates groups of content. */
export const WizDivider = forwardRef<HTMLHRElement, WizDividerProps>(function WizDivider(
  { orientation = "horizontal", decorative = true, ...rest },
  ref,
) {
  const a11y = decorative
    ? { "aria-hidden": true }
    : orientation === "vertical"
      ? { "aria-orientation": "vertical" as const }
      : {};
  return <Line ref={ref} orientation={orientation} {...a11y} {...rest} />;
});
