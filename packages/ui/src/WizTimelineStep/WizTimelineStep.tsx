"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, corner, omitProps, space, textStyle } from "../theme";
import type { WizTimelineStepPosition, WizTimelineStepProps } from "./WizTimelineStep.types";

const POSITIONS: readonly WizTimelineStepPosition[] = ["first", "middle", "last"];

// Measured from the Figma main components (1326:217). Every step is at least 34 px tall, with a
// 20 px indicator column. A one-line label (20 px) sits at the top on first, in the middle on
// middle and at the bottom on last, so the label's top offset is 0, 7 or 14 px.
const STEP_H = 34;
const LINE_H = 20;
const LABEL_TOP: Record<WizTimelineStepPosition, number> = {
  first: 0,
  middle: (STEP_H - LINE_H) / 2,
  last: STEP_H - LINE_H,
};
// The line above the dot: none on first (a 1 px spacer, then a 4 px gap), 12 px on middle,
// 16 px on last.
const TOP_LINE: Record<WizTimelineStepPosition, number> = { first: 1, middle: 12, last: 16 };
const DOT = 10;
const RING = 16;
const RAIL_W = 2;

const Step = styled("li")(({ theme }) => ({
  display: "flex",
  alignItems: "stretch",
  gap: space(theme, "desktop", "component/md"),
  minHeight: STEP_H,
  margin: 0,
  padding: 0,
}));

const Indicator = styled("span", { shouldForwardProp: omitProps("position") })<{
  position: WizTimelineStepPosition;
}>(({ theme, position }) => ({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  flexShrink: 0,
  width: 20,
  overflow: "hidden",
  gap: position === "first" ? space(theme, "desktop", "component/xs") : 0,
}));

const Line = styled("span", { shouldForwardProp: omitProps("visible") })<{ visible: boolean }>(
  ({ theme, visible }) => ({
    display: "block",
    width: RAIL_W,
    flexShrink: 0,
    background: visible ? color(theme, "border/strong") : "transparent",
  }),
);

const Dot = styled("span", { shouldForwardProp: omitProps("latest") })<{ latest: boolean }>(
  ({ theme, latest }) => ({
    display: "block",
    flexShrink: 0,
    width: DOT,
    height: DOT,
    borderRadius: corner(theme, "full"),
    background: latest ? color(theme, "text/primary") : "transparent",
    boxShadow: latest ? "none" : `inset 0 0 0 ${RAIL_W}px ${color(theme, "border/strong")}`,
  }),
);

// Figma places the ring at (2, 3) in the indicator, so the dot sits 2 px from its top and 4 px
// from its bottom. Kept as drawn.
const Ring = styled("span")(({ theme }) => ({
  position: "absolute",
  top: 3,
  left: 2,
  width: RING,
  height: RING,
  borderRadius: corner(theme, "full"),
  boxShadow: `inset 0 0 0 ${RAIL_W}px ${color(theme, "border/strong")}`,
}));

const Label = styled("div", { shouldForwardProp: omitProps("position") })<{
  position: WizTimelineStepPosition;
}>(({ theme, position }) => ({
  ...textStyle(theme, position === "first" ? "Text/SM/Semibold" : "Text/SM/Regular"),
  flex: "1 1 0",
  minWidth: 0,
  paddingTop: LABEL_TOP[position],
  color: color(theme, "text/primary"),
}));

/**
 * One event in a vertical timeline: a dot-and-line rail beside a label. Steps render as `<li>`,
 * so put them in an `<ol>` with no gap and no list styling, newest first. The rail is decoration
 * and hidden from screen readers; the label carries the event and its date.
 *
 * If the label wraps, the line below the dot grows with it, so the rail stays joined.
 */
export const WizTimelineStep = forwardRef<HTMLLIElement, WizTimelineStepProps>(
  function WizTimelineStep({ position, label, ...rest }, ref) {
    const pos = POSITIONS.includes(position) ? position : "middle";
    return (
      <Step ref={ref} {...rest}>
        <Indicator position={pos} aria-hidden>
          <Line visible={pos !== "first"} style={{ height: TOP_LINE[pos] }} />
          <Dot latest={pos === "first"} />
          <Line visible={pos !== "last"} style={{ flexGrow: 1 }} />
          {pos === "first" ? <Ring /> : null}
        </Indicator>
        <Label position={pos}>{label}</Label>
      </Step>
    );
  },
);
