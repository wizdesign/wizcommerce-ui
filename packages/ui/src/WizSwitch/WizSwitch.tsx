"use client";

import { forwardRef, type CSSProperties } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, ease, hiddenInput, omitProps } from "../theme";
import type { WizSwitchProps } from "./WizSwitch.types";

const Root = styled("span", { shouldForwardProp: omitProps("size") })<{ size: "sm" | "md" }>(({
  theme,
  size,
}) => {
  const knob = size === "md" ? 20 : 12;
  const w = size === "md" ? 44 : 32;
  return {
    position: "relative",
    display: "inline-flex",
    flexShrink: 0,
    width: w,
    height: knob + 4,
    isolation: "isolate",
    cursor: "pointer",
    "& .track": {
      position: "absolute",
      inset: 0,
      borderRadius: corner(theme, "full"),
      boxShadow: `inset 0 0 0 1px ${c(theme, "border/default")}`,
    },
    "& .knob": {
      position: "absolute",
      top: 2,
      left: 2,
      width: knob,
      height: knob,
      borderRadius: corner(theme, "full"),
      background: c(theme, "icon/secondary"),
      transition: ease(theme, "transform", "background-color"),
    },
    // The hover / pressed halo: 4 px around the knob, over the track's edge, under the knob.
    "& .halo": {
      position: "absolute",
      top: -2,
      left: -2,
      width: knob + 8,
      height: knob + 8,
      borderRadius: corner(theme, "full"),
      transition: ease(theme, "transform"),
    },
    "& input:checked ~ .halo": { transform: `translateX(${w - knob - 4}px)` },
    "& input:checked ~ .track": { background: c(theme, "success/main"), boxShadow: "none" },
    "& input:checked ~ .knob": {
      transform: `translateX(${w - knob - 4}px)`,
      background: c(theme, "background/surface"),
    },
    "@media (hover: hover)": {
      "&:hover input:enabled ~ .halo": { background: c(theme, "background/hover") },
      "&:hover input:enabled:not(:checked) ~ .track": {
        boxShadow: `inset 0 0 0 1px ${c(theme, "border/bold")}`,
      },
    },
    "&:active input:enabled ~ .halo": { background: c(theme, "background/selected") },
    "& input:focus-visible ~ .track::after": {
      content: '""',
      position: "absolute",
      inset: -4,
      borderRadius: corner(theme, "full"),
      boxShadow: `inset 0 0 0 2px ${c(theme, "border/focus")}`,
    },
    "&:has(input:disabled)": { cursor: "default" },
    "& input:disabled ~ .track": {
      boxShadow: `inset 0 0 0 1px ${c(theme, "border/disabled")}`,
    },
    "& input:disabled ~ .knob": { background: c(theme, "background/disabled") },
    "& input:disabled:checked ~ .track": {
      background: c(theme, "background/disabled"),
      boxShadow: "none",
    },
    "& input:disabled:checked ~ .knob": { background: c(theme, "background/surface") },
    "@media (prefers-reduced-motion: reduce)": { "& .knob": { transition: "none" } },
  };
});

/**
 * An on/off toggle that applies at once. A native checkbox with role="switch": Space toggles it.
 * Name it with a visible `<label htmlFor>` or aria-label.
 */
export const WizSwitch = forwardRef<HTMLInputElement, WizSwitchProps>(function WizSwitch(
  { size = "md", onCheckedChange, onChange, className, style, ...rest },
  ref,
) {
  return (
    <Root size={size} className={className} style={style}>
      <input
        ref={ref}
        type="checkbox"
        role="switch"
        style={hiddenInput as CSSProperties}
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
        {...rest}
      />
      <span className="track" aria-hidden />
      <span className="halo" aria-hidden />
      <span className="knob" aria-hidden />
    </Root>
  );
});
