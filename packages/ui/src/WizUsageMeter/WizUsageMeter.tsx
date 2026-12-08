"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, corner, omitProps, space, textStyle } from "../theme";
import type { PaletteToken } from "../theme";
import type { WizUsageMeterProps } from "./WizUsageMeter.types";

type State = "onTrack" | "overPlan" | "paused";
const OVERAGE_WIDTH = 120; // fixed in Figma

const Meter = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: space(theme, "desktop", "component/sm"),
  width: "100%",
}));
const Row = styled("div")(({ theme }) => ({
  display: "flex",
  gap: space(theme, "desktop", "component/xs"),
  width: "100%",
}));
const Zone = styled("div", { shouldForwardProp: omitProps("fixed", "track") })<{
  fixed?: boolean;
  track: PaletteToken;
}>(({ theme, fixed, track }) => ({
  display: "flex",
  height: 8,
  overflow: "hidden",
  borderRadius: corner(theme, "full"),
  background: color(theme, track),
  ...(fixed ? { width: OVERAGE_WIDTH, flexShrink: 0 } : { flex: "1 1 0", minWidth: 0 }),
}));
const Used = styled("div", { shouldForwardProp: omitProps("fill") })<{ fill: PaletteToken }>(
  ({ theme, fill }) => ({
    height: "100%",
    borderRadius: corner(theme, "full"),
    background: color(theme, fill),
  }),
);
const LabelCell = styled("div", { shouldForwardProp: omitProps("fixed") })<{ fixed?: boolean }>(
  ({ fixed }) => ({
    display: "flex",
    justifyContent: "space-between",
    minWidth: 0,
    ...(fixed ? { width: OVERAGE_WIDTH, flexShrink: 0 } : { flex: "1 1 0" }),
  }),
);
const Text = styled("span", { shouldForwardProp: omitProps("tone", "strong") })<{
  tone: PaletteToken;
  strong?: boolean;
}>(({ theme, tone, strong }) => ({
  ...textStyle(theme, strong ? "Text/XS/Medium" : "Text/XS/Regular"),
  whiteSpace: "nowrap",
  marginLeft: strong ? 0 : "auto",
  color: color(theme, tone),
}));

const CAP_TONE: Record<State, PaletteToken> = {
  onTrack: "text/secondary",
  overPlan: "warning/dark",
  paused: "error/main",
};

/**
 * Shared-credit usage: the plan allowance plus an overage zone up to the cap. The state
 * (on track, over plan, paused) follows from the numbers and `paused`.
 */
export const WizUsageMeter = forwardRef<HTMLDivElement, WizUsageMeterProps>(
  function WizUsageMeter(
    { used, plan, cap, paused = false, planLabel, capLabel, stateLabels, valueText, ...rest },
    ref,
  ) {
    const state: State = paused ? "paused" : used > plan ? "overPlan" : "onTrack";
    const n = (v: number) => v.toLocaleString("en-US");
    const planShare = Math.min(1, Math.max(0, used / plan));
    const overShare = cap > plan ? Math.min(1, Math.max(0, (used - plan) / (cap - plan))) : 0;
    const word =
      state === "overPlan"
        ? (stateLabels?.overPlan ?? "Over plan")
        : state === "paused"
          ? (stateLabels?.paused ?? "Paused")
          : null;
    const readOut =
      valueText ??
      `${n(used)} of ${n(plan)} plan credits used.${word ? ` ${word}.` : ""} Cap ${n(cap)}.`;
    return (
      <Meter
        ref={ref}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={cap}
        aria-valuenow={used}
        aria-valuetext={readOut}
        {...rest}
      >
        <Row aria-hidden>
          <Zone track="background/muted">
            <Used fill="primary/dark" style={{ width: `${planShare * 100}%` }} />
          </Zone>
          <Zone fixed track="warning/bg">
            {state !== "onTrack" ? (
              <Used
                fill={state === "paused" ? "error/main" : "warning/main"}
                style={{ width: `${(state === "paused" ? 1 : overShare) * 100}%` }}
              />
            ) : null}
          </Zone>
        </Row>
        <Row aria-hidden>
          <LabelCell>
            {word ? (
              <Text strong tone={state === "paused" ? "error/text" : "warning/text"}>
                {word}
              </Text>
            ) : null}
            <Text tone="text/secondary">{planLabel ?? `${n(plan)} plan`}</Text>
          </LabelCell>
          <LabelCell fixed>
            <Text tone={CAP_TONE[state]}>{capLabel ?? `${n(cap)} overage cap`}</Text>
          </LabelCell>
        </Row>
      </Meter>
    );
  },
);
