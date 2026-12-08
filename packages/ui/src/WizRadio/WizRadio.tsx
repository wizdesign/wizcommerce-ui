"use client";

import { forwardRef, type CSSProperties } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, hiddenInput, omitProps, textStyle } from "../theme";
import type { WizRadioProps } from "./WizRadio.types";

const ring = (width: number, color: string) => `inset 0 0 0 ${width}px ${color}`;

const Root = styled("label", { shouldForwardProp: omitProps("invalid") })<{ invalid: boolean }>(
  ({ theme, invalid }) => ({
    ...textStyle(theme, "Text/SM/Regular"),
    display: "inline-flex",
    alignItems: "center",
    gap: 4, // 8 px from the ring to the label: the 24 px target adds 4
    // With a label the row is 28 px (24 px target + 2 px above and below); alone it's the 24 px target.
    "&:has(.text)": { minHeight: 28 },
    color: c(theme, "text/primary"),
    cursor: "pointer",
    "& .control": {
      position: "relative",
      display: "inline-flex",
      flexShrink: 0,
      width: 24,
      height: 24,
      isolation: "isolate",
    },
    "& .ring": {
      position: "absolute",
      inset: 4,
      borderRadius: corner(theme, "full"),
      boxShadow: ring(1.5, c(theme, invalid ? "error/main" : "border/strong")),
    },
    "& .halo": {
      position: "absolute",
      inset: 0,
      borderRadius: corner(theme, "full"),
      zIndex: -1,
    },
    "& input:checked + .ring": { boxShadow: ring(5, c(theme, "primary/main")) },
    "@media (hover: hover)": {
      "&:hover input:enabled ~ .halo": { background: c(theme, "background/hover") },
      "&:hover input:enabled:not(:checked) + .ring": {
        boxShadow: ring(1.5, c(theme, "border/bold")),
      },
    },
    "&:active input:enabled ~ .halo": { background: c(theme, "background/selected") },
    "&:active input:enabled:not(:checked) + .ring": {
      boxShadow: ring(1.5, c(theme, "border/bold")),
    },
    "& input:focus-visible ~ .halo": { boxShadow: ring(2, c(theme, "border/focus")) },
    "&:has(input:disabled)": { cursor: "default", color: c(theme, "text/disabled") },
    "& input:disabled + .ring": {
      boxShadow: ring(1.5, c(theme, "border/disabled")),
      opacity: 0.5,
    },
    "& input:disabled:checked + .ring": {
      boxShadow: ring(5, c(theme, "background/disabled")),
      opacity: 1,
    },
  }),
);

/** One choice in a group. Put radios with the same `name` in a fieldset with a legend; arrow keys move between them. */
export const WizRadio = forwardRef<HTMLInputElement, WizRadioProps>(function WizRadio(
  { label, error = false, className, style, ...rest },
  ref,
) {
  return (
    <Root invalid={error} className={className} style={style}>
      <span className="control">
        <input
          ref={ref}
          type="radio"
          aria-invalid={error || undefined}
          style={hiddenInput as CSSProperties}
          {...rest}
        />
        <span className="ring" aria-hidden />
        <span className="halo" aria-hidden />
      </span>
      {label ? <span className="text">{label}</span> : null}
    </Root>
  );
});
