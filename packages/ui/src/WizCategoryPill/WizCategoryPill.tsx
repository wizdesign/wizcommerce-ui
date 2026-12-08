"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import {
  color as c,
  corner,
  ease,
  omitProps,
  space,
  stroke,
  strokeLayer,
  textStyle,
} from "../theme";
import { XIcon } from "../icons/generated/XIcon";
import type { WizCategoryPillProps } from "./WizCategoryPill.types";

const Pill = styled("span", { shouldForwardProp: omitProps("shape", "tone", "on") })<{
  shape: "round" | "square";
  tone: "white" | "black";
  on: boolean;
}>(({ theme, shape, tone, on }) => {
  const black = on && tone === "black";
  return {
    ...strokeLayer(),
    ...stroke(theme, black ? null : on ? "border/strong" : "border/default"),
    display: "inline-flex",
    alignItems: "center",
    flexShrink: 0,
    height: 32,
    padding: `0 ${space(theme, "desktop", "component/md")}`,
    borderRadius: shape === "round" ? corner(theme, "full") : 0,
    background: c(
      theme,
      black ? "background/bold" : on ? "background/selected" : "background/surface",
    ),
    color: c(theme, black ? "text/inverse" : "text/primary"),
    transition: ease(theme, "background-color"),
    ...textStyle(theme, on ? "Text/XS/Medium" : "Text/XS/Regular"),
    // The buttons inside take the pill's text style and colour.
    "& .main": {
      all: "unset",
      display: "inline-flex",
      alignItems: "center",
      whiteSpace: "nowrap",
      cursor: "pointer",
    },
    "& .count": {
      paddingLeft: space(theme, "desktop", "component/xs"),
      color: c(theme, black ? "text/inverse" : "text/secondary"),
    },
    "& .remove": {
      all: "unset",
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      width: 24,
      height: 24,
      paddingLeft: space(theme, "desktop", "component/sm"),
      cursor: "pointer",
    },
    // The ring goes round the whole pill when either button has keyboard focus.
    "&:has(:focus-visible)::before": {
      content: '""',
      position: "absolute",
      inset: -4,
      border: `2px solid ${c(theme, "border/focus")}`,
      borderRadius: shape === "round" ? corner(theme, "full") : corner(theme, "xs"),
      pointerEvents: "none",
    },
    ...(on
      ? {}
      : {
          "@media (hover: hover)": {
            "&:hover:not(:has(:disabled))": { background: c(theme, "background/canvas") },
          },
          "&:active:not(:has(:disabled))": {
            background: c(theme, "background/muted"),
            ...stroke(theme, "border/bold"),
          },
        }),
    "&:has(.main:disabled)": {
      background: c(theme, "background/disabled"),
      color: c(theme, "text/disabled"),
      ...stroke(theme, "border/disabled"),
      "& .main, & .remove": { cursor: "default" },
      "& .count": { color: c(theme, "text/disabled") },
    },
  };
});

/** A selectable category or filter chip, with an optional remove (×) button. */
export const WizCategoryPill = forwardRef<HTMLButtonElement, WizCategoryPillProps>(
  function WizCategoryPill(
    {
      label,
      count,
      showCount = false,
      selected = false,
      shape = "round",
      color = "white",
      onRemove,
      className,
      style,
      type = "button",
      disabled,
      ...rest
    },
    ref,
  ) {
    const radio = rest.role === "radio";
    return (
      <Pill
        shape={shape === "square" ? "square" : "round"}
        tone={color === "black" ? "black" : "white"}
        on={selected}
        className={className}
        style={style}
      >
        <button
          ref={ref}
          type={type}
          className="main"
          disabled={disabled}
          {...(radio ? { "aria-checked": selected } : { "aria-pressed": selected })}
          {...rest}
        >
          {label}
          {showCount && count ? <span className="count">{count}</span> : null}
        </button>
        {onRemove ? (
          <button
            type="button"
            className="remove"
            aria-label={`Remove ${label}`}
            onClick={onRemove}
            disabled={disabled}
          >
            <XIcon size={16} />
          </button>
        ) : null}
      </Pill>
    );
  },
);
