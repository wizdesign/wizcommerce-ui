"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, corner, omitProps, space, textStyle, visuallyHidden } from "../theme";
import { WizStepperDot } from "../WizStepperDot";
import type { WizPipelineStepperProps } from "./WizPipelineStepper.types";

type Size = NonNullable<WizPipelineStepperProps["size"]>;
type Outcome = NonNullable<WizPipelineStepperProps["outcome"]>;
type StageState = "completed" | "skipped" | "current" | "upcoming";

// Measured from the Figma main components (58272:543171). Default: 20 px stages in a 26 px row,
// 3 px connectors, label 8 px below. Compact: 16 px stages, 2 px connectors, no label. Skipped
// stages are 10 px filled dots. Connectors share the width equally.
const ROW = { default: 26, compact: 16 } as const;
const DOT = { default: 20, compact: 16 } as const;
const LINE = { default: 3, compact: 2 } as const;
const SKIPPED_DOT = 10;

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  // The label comes first in the DOM so it is read first; it is drawn under the stages.
  flexDirection: "column-reverse",
  alignItems: "center",
  gap: space(theme, "desktop", "component/sm"),
  width: "100%",
  "& .sr": visuallyHidden,
}));

const Row = styled("ol", { shouldForwardProp: omitProps("size") })<{ size: Size }>(
  ({ size }) => ({
    display: "flex",
    alignItems: "center",
    alignSelf: "stretch",
    height: ROW[size],
    margin: 0,
    padding: 0,
    listStyle: "none",
  }),
);

const Stage = styled("li", { shouldForwardProp: omitProps("last") })<{ last: boolean }>(
  ({ last }) => ({
    display: "flex",
    alignItems: "center",
    alignSelf: "stretch",
    flex: last ? "0 0 auto" : "1 1 auto",
    minWidth: 0,
  }),
);

const Dot = styled(WizStepperDot, { shouldForwardProp: omitProps("size") })<{ size: Size }>(
  ({ theme, size, state, color: tone }) => ({
    width: DOT[size],
    height: DOT[size],
    // Compact's 16 px current stage gets a 2 px ring so a gap shows round its 10 px dot.
    ...(size === "compact" && state === "active"
      ? {
          "&::after": {
            boxShadow: `inset 0 0 0 2px ${color(theme, tone === "success" ? "success/main" : "primary/main")}`,
          },
        }
      : {}),
  }),
);

const SkippedDot = styled("span")(({ theme }) => ({
  flexShrink: 0,
  width: SKIPPED_DOT,
  height: SKIPPED_DOT,
  borderRadius: corner(theme, "full"),
  background: color(theme, "primary/main"),
}));

const Connector = styled("span", { shouldForwardProp: omitProps("size", "tone") })<{
  size: Size;
  tone: "done" | "won" | "ahead";
}>(({ theme, size, tone }) => ({
  flex: "1 1 0",
  minWidth: 0,
  height: LINE[size],
  // Figma centres the 3 px line at y = 11.5. Chrome paints a box at a half-pixel offset on the
  // next whole pixel, so place it at 11 and move it the last half pixel with a transform.
  alignSelf: "flex-start",
  marginTop: Math.floor((ROW[size] - LINE[size]) / 2),
  ...((ROW[size] - LINE[size]) % 2 ? { transform: "translateY(0.5px)" } : {}),
  background: color(
    theme,
    tone === "won"
      ? "success/main"
      : tone === "done"
        ? "primary/main"
        : "background/bold-disabled",
  ),
}));

const Label = styled("p", { shouldForwardProp: omitProps("won") })<{ won: boolean }>(
  ({ theme, won }) => ({
    ...textStyle(theme, "Text/SM/Semibold"),
    margin: 0,
    // Stage names can come from a customer's CRM, so long ones wrap, centred under the stages.
    maxWidth: "100%",
    textAlign: "center",
    overflowWrap: "anywhere",
    color: color(theme, won ? "success/text" : "text/primary"),
  }),
);

const SUFFIX: Record<StageState, string> = {
  completed: ", completed",
  skipped: ", skipped",
  current: "",
  upcoming: "",
};

/**
 * Where a deal sits in the sales pipeline, for CRM record headers (default) and feed cards
 * (compact). Passed stages show a check, skipped stages a small dot, the current stage is ringed,
 * and the label underneath names it ("Current stage: Proposal").
 *
 * Renders the label as real text, then an `<ol>` of stages with `aria-current="step"` on the
 * current one and hidden "completed" / "skipped" text on passed stages. Stages aren't focusable:
 * moving a deal happens through its own actions.
 */
export const WizPipelineStepper = forwardRef<HTMLDivElement, WizPipelineStepperProps>(
  function WizPipelineStepper(
    {
      stages,
      current,
      skipped = [],
      outcome = "open",
      size: sizeProp = "default",
      label = "Pipeline",
      ...rest
    },
    ref,
  ) {
    const size: Size = sizeProp === "compact" ? "compact" : "default";
    const result: Outcome = outcome === "won" || outcome === "lost" ? outcome : "open";
    const count = stages.length;
    const at = Math.min(Math.max(Math.round(Number(current)) || 1, 1), Math.max(count, 1));
    // Compact + won: the deal is closed, so every stage turns success.
    const allWon = size === "compact" && result === "won";
    const skip = new Set(skipped);
    const stateOf = (n: number): StageState =>
      allWon
        ? "completed"
        : n === at
          ? "current"
          : n > at
            ? "upcoming"
            : skip.has(n)
              ? "skipped"
              : "completed";

    const name = stages[at - 1] ?? "";
    const summary =
      result === "won" && size === "compact"
        ? "Won"
        : result === "lost"
          ? `Lost at ${name}`
          : `Current stage: ${name}`;

    return (
      <Root ref={ref} {...rest}>
        {size === "default" ? (
          <Label won={result === "won"}>{summary}</Label>
        ) : (
          <p className="sr">{summary}</p>
        )}
        {/* role="list" isn't redundant: Safari with VoiceOver drops list semantics from an <ol>
            with list-style: none, and with them the list's name ("Pipeline"). Keep it. */}
        <Row size={size} role="list" aria-label={label}>
          {stages.map((stage, i) => {
            const n = i + 1;
            const state = stateOf(n);
            const last = n === count;
            return (
              <Stage
                key={`${n}-${stage}`}
                last={last}
                aria-current={state === "current" ? "step" : undefined}
              >
                {state === "skipped" ? (
                  <SkippedDot aria-hidden />
                ) : (
                  <Dot
                    size={size}
                    state={
                      state === "completed"
                        ? "completed"
                        : state === "current"
                          ? result === "lost"
                            ? "lost"
                            : "active"
                          : "upcoming"
                    }
                    color={allWon ? "success" : "brand"}
                  />
                )}
                <span className="sr">
                  {stage}
                  {state === "current" && result === "lost" ? ", lost" : SUFFIX[state]}
                </span>
                {last ? null : (
                  <Connector
                    aria-hidden
                    size={size}
                    tone={allWon ? "won" : n < at ? "done" : "ahead"}
                  />
                )}
              </Stage>
            );
          })}
        </Row>
      </Root>
    );
  },
);
