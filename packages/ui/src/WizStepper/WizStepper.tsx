"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, omitProps, space, textStyle, visuallyHidden } from "../theme";
import { WizDivider } from "../WizDivider";
import { WizStepperDot } from "../WizStepperDot";
import type { WizStepperProps } from "./WizStepper.types";

type StepState = "completed" | "active" | "upcoming";

// Measured from the Figma main components (56202:106983): 12 px between a step and the divider,
// 8 px between the dot and its label, and each divider 60 px wide at rest. Dividers share any
// extra width when the stepper is stretched.
const DIVIDER_MIN = 60;

const Root = styled("ol")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: space(theme, "desktop", "component/md"),
  margin: 0,
  padding: 0,
  listStyle: "none",
}));

const Step = styled("li", { shouldForwardProp: omitProps("last") })<{ last: boolean }>(
  ({ theme, last }) => ({
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/md"),
    flex: last ? "0 0 auto" : "1 1 auto",
    minWidth: 0,
  }),
);

const Marker = styled("span")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  flexShrink: 0,
  gap: space(theme, "desktop", "component/sm"),
}));

const Label = styled("span", { shouldForwardProp: omitProps("state") })<{ state: StepState }>(
  ({ theme, state }) => ({
    ...textStyle(theme, state === "active" ? "Text/SM/Semibold" : "Text/SM/Medium"),
    whiteSpace: "nowrap",
    color: color(theme, state === "active" ? "text/primary" : "text/secondary"),
    "& .sr": visuallyHidden,
  }),
);

const Divider = styled(WizDivider)({
  flex: `1 0 ${DIVIDER_MIN}px`,
  width: "auto",
  alignSelf: "center",
});

/**
 * Where the user is in a short linear flow: checkout, setup, a multi-step form. Done steps show
 * the green check, the current step is bold, upcoming steps are quiet. Steps are a record, not
 * controls, so they aren't focusable.
 *
 * Renders an `<ol>` named for the flow and the current step ("Checkout, step 2 of 2: Address"),
 * with `aria-current="step"` on the current item and a hidden "completed" on done steps. The
 * dividers grow when the stepper is wider than its content.
 */
export const WizStepper = forwardRef<HTMLOListElement, WizStepperProps>(function WizStepper(
  { steps, current, label, ...rest },
  ref,
) {
  const count = steps.length;
  const at = Math.min(Math.max(Math.round(Number(current)) || 1, 1), Math.max(count, 1));
  const name = count ? `${label}, step ${at} of ${count}: ${steps[at - 1]}` : label;
  return (
    // role="list" isn't redundant: Safari with VoiceOver drops list semantics from an <ol> with
    // list-style: none, and with them the list's name ("Checkout, step 2 of 4: …"). Keep it.
    <Root ref={ref} role="list" aria-label={name} {...rest}>
      {steps.map((step, i) => {
        const n = i + 1;
        const state: StepState = n < at ? "completed" : n === at ? "active" : "upcoming";
        const last = n === count;
        return (
          <Step
            key={`${n}-${step}`}
            last={last}
            aria-current={state === "active" ? "step" : undefined}
          >
            <Marker>
              <WizStepperDot state={state} color="success" />
              <Label state={state}>
                {step}
                {state === "completed" ? <span className="sr">, completed</span> : null}
              </Label>
            </Marker>
            {last ? null : <Divider />}
          </Step>
        );
      })}
    </Root>
  );
});
