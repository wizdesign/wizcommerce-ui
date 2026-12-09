"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, hiddenInput, omitProps, textStyle } from "../theme";
import { CheckIcon } from "../icons/generated/CheckIcon";
import type { WizCheckboxProps } from "./WizCheckbox.types";

const Root = styled("label", { shouldForwardProp: omitProps("tone", "invalid") })<{
  tone: "orange" | "black";
  invalid: boolean;
}>(({ theme, tone, invalid }) => {
  const on = c(theme, tone === "orange" ? "primary/main" : "background/bold");
  return {
    ...textStyle(theme, "Text/SM/Regular"),
    display: "inline-flex",
    alignItems: "center",
    gap: 4, // 8 px from the box to the label: the 28 px target adds 4
    color: c(theme, "text/primary"),
    cursor: "pointer",
    "& .control": {
      position: "relative",
      display: "inline-flex",
      flexShrink: 0,
      width: 28,
      height: 28,
      borderRadius: corner(theme, "md"),
    },
    "& .box": {
      position: "absolute",
      inset: 4,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: corner(theme, "sm"),
      background: c(theme, "background/surface"),
      boxShadow: `inset 0 0 0 1.5px ${c(theme, invalid ? "error/main" : "icon/secondary")}`,
      color: c(theme, "icon/inverse"),
    },
    "& .box > *": { display: "none" },
    "& input:checked + .box, & input:indeterminate + .box": {
      background: on,
      boxShadow: "none",
    },
    "& input:checked:not(:indeterminate) + .box > svg, & input:indeterminate + .box > i": {
      display: "block",
    },
    "& .box > i": {
      width: 10,
      height: 2,
      borderRadius: corner(theme, "xs"),
      background: "currentColor",
    },
    "@media (hover: hover)": {
      "&:hover input:enabled ~ .halo": { background: c(theme, "background/hover") },
      "&:hover input:enabled:not(:checked):not(:indeterminate) + .box": {
        boxShadow: `inset 0 0 0 1.5px ${c(theme, "border/bold")}`,
      },
    },
    "&:active input:enabled ~ .halo": { background: c(theme, "background/selected") },
    "&:active input:enabled:not(:checked):not(:indeterminate) + .box": {
      boxShadow: `inset 0 0 0 1.5px ${c(theme, "border/bold")}`,
    },
    "& .halo": {
      position: "absolute",
      inset: 0,
      borderRadius: corner(theme, "md"),
      zIndex: -1,
    },
    "& input:focus-visible ~ .halo": {
      boxShadow: `inset 0 0 0 2px ${c(theme, "border/focus")}`,
    },
    "&:has(input:disabled)": { cursor: "default", color: c(theme, "text/disabled") },
    "& input:disabled + .box": {
      background: c(theme, "background/muted"),
      boxShadow: `inset 0 0 0 1.5px ${c(theme, "border/disabled")}`,
    },
    "& input:disabled:checked + .box, & input:disabled:indeterminate + .box": {
      background: c(theme, "background/disabled"),
      boxShadow: "none",
    },
    "& .control, & .text": { isolation: "isolate" },
  };
});

/** Pick one or more independent options. A native checkbox: Space toggles it. */
export const WizCheckbox = forwardRef<HTMLInputElement, WizCheckboxProps>(function WizCheckbox(
  {
    label,
    indeterminate = false,
    error = false,
    color = "orange",
    onCheckedChange,
    onChange,
    className,
    style,
    ...rest
  },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <Root tone={color} invalid={error} className={className} style={style}>
      <span className="control">
        <input
          ref={input}
          type="checkbox"
          aria-invalid={error || undefined}
          style={hiddenInputStyle}
          onChange={(e) => {
            onChange?.(e);
            onCheckedChange?.(e.target.checked);
          }}
          {...rest}
        />
        <span className="box" aria-hidden>
          <CheckIcon size={16} />
          <i />
        </span>
        <span className="halo" aria-hidden />
      </span>
      {label ? <span className="text">{label}</span> : null}
    </Root>
  );
});

const hiddenInputStyle = hiddenInput as CSSProperties;
