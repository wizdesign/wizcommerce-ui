"use client";

import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  type KeyboardEvent,
} from "react";
import { styled } from "@mui/material/styles";
import { ArrowDownIcon } from "@wizdesign/icons/ArrowDownIcon";
import { ArrowUpIcon } from "@wizdesign/icons/ArrowUpIcon";
import { color as c, corner, ease, focusRing, space, textStyle } from "../theme";
import type {
  WizMetricChipGroupProps,
  WizMetricChipProps,
  WizMetricChipTrend,
} from "./WizMetricChip.types";

const CHANGE = {
  up: "success/text",
  down: "error/text",
  neutral: "text/tertiary",
  warning: "warning/text",
} as const;

/** Set by WizMetricChipGroup: the chip is a tab, and whether it is the one Tab stops on. */
const Slot = createContext<{ tabStop: boolean } | null>(null);

const Root = styled("button")(({ theme }) => ({
  all: "unset",
  ...focusRing(theme, { radius: "xs" }),
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: space(theme, "desktop", "component/sm"),
  boxSizing: "border-box",
  width: 220,
  minWidth: 0,
  height: 129,
  padding: `${space(theme, "desktop", "component/lg")} ${space(theme, "desktop", "component/xl")}`,
  background: c(theme, "background/surface"),
  // Figma's stroke is centred on the edge: half inside, half outside. (Chrome rounds a
  // fractional outline-offset, so two half-pixel shadows draw it instead.)
  boxShadow: `0 0 0 0.5px ${c(theme, "border/hairline")}, inset 0 0 0 0.5px ${c(theme, "border/hairline")}`,
  cursor: "pointer",
  textAlign: "left",
  transition: ease(theme, "background-color"),
  position: "relative",

  "@media (hover: hover)": {
    "&:hover": { background: c(theme, "background/hover") },
  },
  '&[aria-selected="true"], &[aria-pressed="true"]': {
    background: c(theme, "background/canvas"),
    "@media (hover: hover)": {
      "&:hover": { background: c(theme, "background/hover") },
    },
  },

  // Active content is 2 px taller than the fixed height, as in Figma: overflow, don't squeeze.
  "& > *": { flexShrink: 0 },
  "& .bar": {
    width: 40,
    height: 3,
    flex: "none",
    borderRadius: corner(theme, "full"),
    background: c(theme, "primary/main"),
  },
  "& .label": {
    ...textStyle(theme, "Text/XS/Regular"),
    color: c(theme, "text/secondary"),
    maxWidth: "100%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  "& .label.active": {
    ...textStyle(theme, "Text/XS/Semibold"),
    color: c(theme, "primary/text"),
  },
  "& .value": {
    ...textStyle(theme, "Text/XL/Semibold"),
    color: c(theme, "text/primary"),
    whiteSpace: "nowrap",
  },
  "& .change": {
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/xs"),
    ...textStyle(theme, "Text/XS/Medium"),
    whiteSpace: "nowrap",
  },
  "& .icon-up": { color: c(theme, "icon/success"), flex: "none" },
  "& .icon-down": { color: c(theme, "icon/error"), flex: "none" },
}));

function spoken(trend: WizMetricChipTrend, change: string) {
  if (trend === "up" || trend === "down") {
    return `${trend} ${change.replace(/^[+\-−–]\s*/, "")}`;
  }
  return change;
}

/**
 * One metric in a data panel's switcher: label, value and change. Put the chips in a
 * WizMetricChipGroup, which makes them tabs: the active chip picks what the panel below shows.
 */
export const WizMetricChip = forwardRef<HTMLButtonElement, WizMetricChipProps>(
  function WizMetricChip(
    { label, value, change, changeLabel, trend = "up", active = false, type, ...rest },
    ref,
  ) {
    const slot = useContext(Slot);
    const tone: WizMetricChipTrend = trend in CHANGE ? trend : "up";
    const name = [label, value, change ? (changeLabel ?? spoken(tone, change)) : null]
      .filter(Boolean)
      .join(", ");
    const roleProps = slot
      ? { role: "tab", "aria-selected": active, tabIndex: slot.tabStop ? 0 : -1 }
      : { "aria-pressed": active };
    return (
      <Root ref={ref} type={type ?? "button"} aria-label={name} {...roleProps} {...rest}>
        {active ? <span className="bar" aria-hidden="true" /> : null}
        <span className={active ? "label active" : "label"}>{label}</span>
        <span className="value">{value}</span>
        {change ? (
          <span className="change">
            {tone === "up" ? <ArrowUpIcon className="icon-up" size={12} /> : null}
            {tone === "down" ? <ArrowDownIcon className="icon-down" size={12} /> : null}
            <ChangeText tone={tone}>{change}</ChangeText>
          </span>
        ) : null}
      </Root>
    );
  },
);

const ChangeText = styled("span")<{ tone: WizMetricChipTrend }>(({ theme, tone }) => ({
  color: c(theme, CHANGE[tone]),
}));

const Group = styled("div")({
  display: "flex",
  width: "100%",
  // Chips sit edge to edge, their strokes overlapping into one line.
  "& > [role='tab']": { flex: "1 1 0", width: "auto" },
});

const KEYS = ["ArrowLeft", "ArrowRight", "Home", "End"];

/**
 * A row of WizMetricChips as a labelled tab list. One Tab stop (the active chip); Left/Right,
 * Home and End move to another chip and select it.
 */
export const WizMetricChipGroup = forwardRef<HTMLDivElement, WizMetricChipGroupProps>(
  function WizMetricChipGroup({ label, children, onKeyDown, ...rest }, ref) {
    const items = Children.toArray(children);
    const hasActive = items.some(
      (child) => isValidElement(child) && Boolean((child.props as WizMetricChipProps).active),
    );

    function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
      onKeyDown?.(event);
      if (event.defaultPrevented || !KEYS.includes(event.key)) return;
      const tabs = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>("[role='tab']:not(:disabled)"),
      );
      const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
      if (current === -1) return;
      event.preventDefault();
      const last = tabs.length - 1;
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? last
            : event.key === "ArrowRight"
              ? (current + 1) % tabs.length
              : (current - 1 + tabs.length) % tabs.length;
      const target = tabs[next];
      if (!target) return;
      target.focus();
      target.click();
    }

    return (
      <Group ref={ref} role="tablist" aria-label={label} onKeyDown={handleKeyDown} {...rest}>
        {items.map((child, i) => {
          const active =
            isValidElement(child) && Boolean((child.props as WizMetricChipProps).active);
          return (
            <Slot.Provider
              key={isValidElement(child) ? (child.key ?? i) : i}
              value={{ tabStop: active || (!hasActive && i === 0) }}
            >
              {child}
            </Slot.Provider>
          );
        })}
      </Group>
    );
  },
);
