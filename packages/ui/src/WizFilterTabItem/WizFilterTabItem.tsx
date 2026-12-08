"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import {
  color as c,
  corner,
  focusRing,
  omitProps,
  space,
  textStyle,
  visuallyHidden,
} from "../theme";
import type { WizFilterTabItemProps } from "./WizFilterTabItem.types";

const Root = styled("button", { shouldForwardProp: omitProps("on") })<{ on: boolean }>(
  ({ theme, on }) => ({
    ...focusRing(theme),
    ...textStyle(theme, "Text/XS/Regular"),
    appearance: "none",
    border: 0,
    margin: 0,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/sm"),
    width: "100%",
    minHeight: 50,
    boxSizing: "border-box",
    padding: `${space(theme, "desktop", "component/md")} ${space(theme, "desktop", "component/lg")}`,
    textAlign: "left",
    background: c(theme, on ? "background/surface" : "background/muted"),
    color: c(theme, "text/primary"),
    // Selected: a 2 px bar on the left edge (Figma fills it with background/bold).
    boxShadow: on ? `inset 2px 0 0 ${c(theme, "background/bold")}` : "none",
    "& .label": {
      flex: "1 1 0",
      minWidth: 0,
      display: "flex",
      alignItems: "center",
      gap: space(theme, "desktop", "component/sm"),
    },
    "& .label > span": { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
    "& .dot": {
      flexShrink: 0,
      width: 6,
      height: 6,
      borderRadius: corner(theme, "full"),
      background: c(theme, "primary/dark"),
    },
    "& .count": { flexShrink: 0, color: c(theme, "text/secondary") },
    "& .sr": visuallyHidden,
    ...(on
      ? {}
      : {
          "@media (hover: hover)": {
            "&:hover:not(:disabled)": { background: c(theme, "background/hover") },
          },
        }),
    "&:disabled": {
      cursor: "default",
      color: c(theme, "text/disabled"),
      "& .count": { color: c(theme, "text/disabled") },
      "& .dot": { background: c(theme, "text/disabled") },
    },
  }),
);

/**
 * One tab in the filter side panel. role="tab": put tabs in a role="tablist"
 * aria-orientation="vertical" and point aria-controls at each panel. The dot is colour only,
 * so the name says how many are applied ("Category, 3 applied").
 */
export const WizFilterTabItem = forwardRef<HTMLButtonElement, WizFilterTabItemProps>(
  function WizFilterTabItem(
    { label, count, applied, selected = false, type = "button", ...rest },
    ref,
  ) {
    const dot = applied ?? (count ?? 0) > 0;
    return (
      <Root ref={ref} type={type} role="tab" aria-selected={selected} on={selected} {...rest}>
        <span className="label">
          {dot ? <i className="dot" aria-hidden /> : null}
          <span>{label}</span>
        </span>
        {count !== undefined ? (
          <span className="count" aria-hidden>
            {count}
          </span>
        ) : null}
        {dot && count ? <span className="sr">, {count} applied</span> : null}
      </Root>
    );
  },
);
