"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, insideStroke, omitProps } from "../theme";
import { CheckIcon } from "@wizdesign/icons/CheckIcon";
import { XIcon } from "@wizdesign/icons/XIcon";
import type { WizStepperDotProps } from "./WizStepperDot.types";

type State = NonNullable<WizStepperDotProps["state"]>;
type Tone = NonNullable<WizStepperDotProps["color"]>;

const Dot = styled("span", { shouldForwardProp: omitProps("state", "tone") })<{
  state: State;
  tone: Tone;
}>(({ theme, state, tone }) => {
  const main = c(theme, tone === "success" ? "success/main" : "primary/main");
  const filled = state === "completed" || state === "lost";
  return {
    ...(filled
      ? {}
      : insideStroke(
          theme,
          state === "upcoming"
            ? "border/strong"
            : tone === "success"
              ? "success/main"
              : "primary/main",
          state === "upcoming" ? 2 : 3,
        )),
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: 20,
    height: 20,
    borderRadius: corner(theme, "full"),
    // Lost is error/main in both colours: the deal stopped at this stage.
    background:
      state === "lost"
        ? c(theme, "error/main")
        : state === "completed"
          ? main
          : c(theme, "background/surface"),
    color: c(theme, "icon/inverse"),
    "& > i": { width: 10, height: 10, borderRadius: corner(theme, "full"), background: main },
  };
});

/**
 * A step marker for steppers and progress trackers. Decorative: the step's text label carries
 * the state, so the dot is hidden from screen readers.
 */
export const WizStepperDot = forwardRef<HTMLSpanElement, WizStepperDotProps>(
  function WizStepperDot({ state = "upcoming", color = "success", ...rest }, ref) {
    return (
      <Dot ref={ref} state={state} tone={color} aria-hidden {...rest}>
        {state === "active" ? <i /> : null}
        {state === "completed" ? <CheckIcon size={12} /> : null}
        {state === "lost" ? <XIcon size={12} /> : null}
      </Dot>
    );
  },
);
