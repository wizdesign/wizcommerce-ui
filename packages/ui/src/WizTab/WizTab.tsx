"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import {
  color as c,
  corner,
  ease,
  focusRing,
  omitProps,
  space,
  stroke,
  strokeLayer,
  textStyle,
  visuallyHidden,
} from "../theme";
import type { PaletteToken, RadiusToken, SpaceToken } from "../theme";
import { ChevronDownIcon } from "@wizdesign/icons/ChevronDownIcon";
import { ListViewIcon } from "@wizdesign/icons/ListViewIcon";
import type { WizTabProps, WizTabVariant } from "./WizTab.types";

interface Look {
  h: number;
  minW: number;
  padX: SpaceToken | 0;
  r: RadiusToken;
  ring: RadiusToken;
  rest?: [PaletteToken | null, PaletteToken | null]; // [fill, stroke] when inactive
  on: [PaletteToken | null, PaletteToken | null, PaletteToken]; // [fill, stroke, text] when active
}
const LOOK: Record<WizTabVariant, Look> = {
  chip: {
    h: 32,
    minW: 48,
    padX: "component/lg",
    r: "xs",
    ring: "sm",
    on: ["background/surface", "border/default", "text/primary"],
  },
  underline: {
    h: 40,
    minW: 72,
    padX: "component/md",
    r: "none",
    ring: "xs",
    on: [null, null, "text/primary"],
  },
  "chip-rounded": {
    h: 40,
    minW: 48,
    padX: "component/md",
    r: "full",
    ring: "full",
    rest: ["background/surface", "border/default"],
    on: ["background/bold", "border/default", "text/inverse"],
  },
  "chip-square": {
    h: 40,
    minW: 48,
    padX: "component/md",
    r: "sm",
    ring: "md",
    rest: ["background/surface", "border/default"],
    on: ["background/bold", "border/default", "text/inverse"],
  },
  segment: {
    h: 32,
    minW: 48,
    padX: "component/sm",
    r: "xs",
    ring: "sm",
    on: ["background/surface", "border/default", "text/primary"],
  },
  "segment-icon": {
    h: 32,
    minW: 36,
    padX: 0,
    r: "xs",
    ring: "sm",
    on: ["background/surface", "border/default", "text/primary"],
  },
  "segment-small": {
    h: 24,
    minW: 40,
    padX: "component/md",
    r: "sm",
    ring: "md",
    on: ["background/surface", "border/default", "text/primary"],
  },
};

const Root = styled("button", { shouldForwardProp: omitProps("kind", "on") })<{
  kind: WizTabVariant;
  on: boolean;
}>(({ theme, kind, on }) => {
  const l = LOOK[kind] ?? LOOK.chip;
  const [fill, line] = on ? l.on : (l.rest ?? [null, null]);
  return {
    ...strokeLayer(),
    ...stroke(theme, line),
    ...focusRing(theme, { radius: l.ring }),
    ...textStyle(theme, kind === "segment-small" ? "Text/XS/Medium" : "Text/SM/Medium"),
    appearance: "none",
    border: 0,
    margin: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    whiteSpace: "nowrap",
    gap: space(theme, "desktop", "component/xs"),
    height: l.h,
    minWidth: l.minW,
    boxSizing: "border-box",
    ...(kind === "segment-icon" ? { width: 36 } : {}),
    padding: l.padX ? `0 ${space(theme, "desktop", l.padX)}` : 0,
    borderRadius: corner(theme, l.r),
    background: fill ? c(theme, fill) : "transparent",
    color: c(theme, on ? l.on[2] : "text/secondary"),
    // Underline: the active tab's 2 px bar sits on its bottom edge.
    ...(kind === "underline" && on
      ? { boxShadow: `inset 0 -2px 0 ${c(theme, "border/bold")}` }
      : {}),
    transition: ease(theme, "background-color", "color"),
    ...(on
      ? {}
      : {
          "@media (hover: hover)": {
            "&:hover:not(:disabled)": { background: c(theme, "background/hover") },
          },
          "&:active:not(:disabled)": { background: c(theme, "background/selected") },
        }),
    "&:disabled": {
      cursor: "default",
      color: c(theme, "text/disabled"),
      ...(l.rest
        ? { background: c(theme, "background/bold-disabled"), ...stroke(theme, null) }
        : {}),
    },
    "& .badge": {
      ...textStyle(theme, "Text/2XS/Caps"),
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: 16,
      height: 16,
      boxSizing: "border-box",
      padding: `0 ${space(theme, "desktop", "component/xs")}`,
      borderRadius: corner(theme, "full"),
    },
    "& .badge.red": { background: c(theme, "error/main"), color: c(theme, "text/inverse") },
    "& .badge.grey": {
      background: c(theme, "background/muted"),
      color: c(theme, "text/secondary"),
    },
    "& .sr": visuallyHidden,
  };
});

/**
 * One tab: role="tab" with aria-selected. Put tabs in a role="tablist" with an aria-label; only
 * the selected tab is in the Tab order (the list moves focus with the arrow keys).
 */
export const WizTab = forwardRef<HTMLButtonElement, WizTabProps>(function WizTab(
  {
    label,
    variant = "chip",
    selected = false,
    count,
    notification,
    showChevron = false,
    icon: Icon = ListViewIcon,
    type = "button",
    ...rest
  },
  ref,
) {
  const iconOnly = variant === "segment-icon";
  return (
    <Root
      ref={ref}
      type={type}
      role="tab"
      aria-selected={selected}
      aria-label={iconOnly ? label : undefined}
      tabIndex={selected ? 0 : -1}
      kind={variant}
      on={selected}
      {...rest}
    >
      {iconOnly ? <Icon size={20} /> : label}
      {!iconOnly && notification && count ? (
        <>
          <span className={`badge ${notification}`} aria-hidden>
            {count}
          </span>
          <span className="sr">, {count} new</span>
        </>
      ) : null}
      {!iconOnly && showChevron ? <ChevronDownIcon size={16} /> : null}
    </Root>
  );
});
