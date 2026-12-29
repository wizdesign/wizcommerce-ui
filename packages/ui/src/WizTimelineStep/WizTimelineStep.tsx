"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, corner, omitProps, space, textStyle } from "../theme";
import type { WizTimelineStepPosition, WizTimelineStepProps } from "./WizTimelineStep.types";

const POSITIONS: readonly WizTimelineStepPosition[] = ["first", "middle", "last"];

// Measured from the Figma main components (1326:217). Every position has the same layout: the
// label starts at the top, and the dot's centre sits at y 10, level with the label's first line.
// Steps are at least 40 px tall (20 on last), and the label keeps a component/lg gap below it on
// first and middle, so wrapped labels don't run into the next step.
const MIN_H: Record<WizTimelineStepPosition, number> = { first: 40, middle: 40, last: 20 };
// Above the dot: a 2 px spacer on first (the ring starts at y 2), a 5 px line on middle and last.
const TOP_LINE = 5;
const RING_TOP = 2;
const DOT = 10;
const RING = 16;
const RAIL_W = 2;

const Step = styled("li", { shouldForwardProp: omitProps("position") })<{
  position: WizTimelineStepPosition;
}>(({ theme, position }) => ({
  display: "flex",
  alignItems: "stretch",
  gap: space(theme, "desktop", "component/md"),
  minHeight: MIN_H[position],
  margin: 0,
  padding: 0,
}));

const Indicator = styled("span")({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  flexShrink: 0,
  width: 20,
  overflow: "hidden",
});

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

// First only: a 16 px ring with the dot centred inside it.
const Ring = styled("span")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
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
  paddingBottom: position === "last" ? 0 : space(theme, "desktop", "component/lg"),
  color: color(theme, "text/primary"),
}));

/**
 * One event in a vertical timeline: a dot-and-line rail beside a label. Steps render as `<li>`,
 * so put them in an `<ol role="list">` with no gap and no list styling, newest first. Keep the
 * role: Safari with VoiceOver drops list semantics from a list without markers. The rail is
 * decoration and hidden from screen readers; the label carries the event and its date.
 *
 * If the label wraps, the line below the dot grows with it, so the rail stays joined, and a
 * 16 px gap stays below the label.
 */
export const WizTimelineStep = forwardRef<HTMLLIElement, WizTimelineStepProps>(
  function WizTimelineStep({ position, label, ...rest }, ref) {
    const pos = POSITIONS.includes(position) ? position : "middle";
    return (
      <Step ref={ref} position={pos} {...rest}>
        <Indicator aria-hidden>
          {pos === "first" ? (
            <>
              <Line visible={false} style={{ height: RING_TOP }} />
              <Ring>
                <Dot latest />
              </Ring>
            </>
          ) : (
            <>
              <Line visible style={{ height: TOP_LINE }} />
              <Dot latest={false} />
            </>
          )}
          <Line visible={pos !== "last"} style={{ flexGrow: 1 }} />
        </Indicator>
        <Label position={pos}>{label}</Label>
      </Step>
    );
  },
);
