"use client";

import { forwardRef } from "react";
import { keyframes, styled } from "@mui/material/styles";
import { color, corner, omitProps, wizTokens } from "../theme";
import { CheckIcon } from "../icons/generated/CheckIcon";
import { XIcon } from "../icons/generated/XIcon";
import type { WizStatusIconProps } from "./WizStatusIcon.types";

type State = NonNullable<WizStatusIconProps["state"]>;

const spin = keyframes({ to: { transform: "rotate(360deg)" } });

const Root = styled("span", { shouldForwardProp: omitProps("state") })<{ state: State }>(
  ({ theme, state }) => ({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: 16,
    height: 16,
    borderRadius: corner(theme, "full"),
    color: color(theme, "icon/inverse"),
    background:
      state === "success"
        ? color(theme, "success/main")
        : state === "error"
          ? color(theme, "error/main")
          : "none",
    "& svg[data-spinner]": {
      // No duration token fits a spinner; duration/slowest is the closest motion token.
      animation: `${spin} ${wizTokens(theme).motion.duration.slowest} ${wizTokens(theme).motion.easing.linear} infinite`,
      "@media (prefers-reduced-motion: reduce)": { animation: "none" },
    },
  }),
);

/** 16 px status mark for runs, uploads and syncs: arc (loading), check (success) or x (error). */
export const WizStatusIcon = forwardRef<HTMLSpanElement, WizStatusIconProps>(
  function WizStatusIcon({ state = "success", label, ...rest }, ref) {
    const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
    return (
      <Root ref={ref} state={state} {...a11y} {...rest}>
        {state === "success" ? <CheckIcon size={12} /> : null}
        {state === "error" ? <XIcon size={12} /> : null}
        {state === "loading" ? <Spinner /> : null}
      </Root>
    );
  },
);

/**
 * Track: a 2 px ring (inner radius 75 %). Arc: 225° of the ring from 12 o'clock.
 * Figma binds the track to primary/bg (its doc still says tonal/pressed, which isn't a token).
 */
const Spinner = styled((props: { className?: string }) => (
  <svg width={16} height={16} viewBox="0 0 16 16" data-spinner {...props}>
    <path
      className="track"
      d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0Zm0 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Z"
      fillRule="evenodd"
    />
    <path className="arc" d="M8 0a8 8 0 1 1-5.657 13.657l1.414-1.414A6 6 0 1 0 8 2Z" />
  </svg>
))(({ theme }) => ({
  "& .track": { fill: color(theme, "primary/bg") },
  "& .arc": { fill: color(theme, "primary/dark") },
}));
