"use client";

import { forwardRef, useState } from "react";
import { styled } from "@mui/material/styles";
import { ChevronDownIcon } from "@wizdesign/icons/ChevronDownIcon";
import { ChevronRightIcon } from "@wizdesign/icons/ChevronRightIcon";
import { color as c, ease, focusRing, omitProps, space, textStyle } from "../theme";
import { WizBadge } from "../WizBadge";
import type { WizGroupHeaderProps } from "./WizGroupHeader.types";

const LEVELS: unknown[] = [2, 3, 4, 5, 6];

const Heading = styled("h3", { shouldForwardProp: omitProps("fill") })<{ fill: boolean }>(
  ({ fill }) => ({
    display: fill ? "flex" : "inline-flex",
    width: fill ? "100%" : undefined,
    margin: 0,
    font: "inherit",
  }),
);

const Toggle = styled("button")(({ theme }) => ({
  ...focusRing(theme, { radius: "xs" }),
  display: "flex",
  alignItems: "center",
  flex: "1 1 auto",
  gap: space(theme, "desktop", "component/sm"),
  minHeight: 32,
  minWidth: 0,
  boxSizing: "border-box",
  padding: `${space(theme, "desktop", "component/xs")} ${space(theme, "desktop", "component/sm")}`,
  border: 0,
  borderRadius: 0,
  background: c(theme, "background/surface"),
  color: c(theme, "text/primary"),
  textAlign: "start",
  cursor: "pointer",
  transition: ease(theme, "background-color"),
  "@media (hover: hover)": { "&:hover": { background: c(theme, "background/hover") } },
  "& .chevron": { display: "flex", flexShrink: 0, color: c(theme, "icon/secondary") },
  "& .label": {
    ...textStyle(theme, "Text/XS/Semibold"),
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  "& .count": { display: "flex", flexShrink: 0 },
}));

/**
 * Figma `WizGroupHeader`: the collapsible header over a group of rows in a list (chevron, label,
 * optional count). For page sections with their own content, use WizAccordion.
 *
 * A heading holding a button with aria-expanded (and aria-controls when `controls` is set). The
 * count is part of the button's name ("Today, 3 activities"), not a separate stop. Hiding the
 * rows when collapsed is up to the list.
 */
export const WizGroupHeader = forwardRef<HTMLHeadingElement, WizGroupHeaderProps>(
  function WizGroupHeader(
    {
      label,
      count,
      showCount = true,
      countLabel,
      expanded,
      defaultExpanded = true,
      onExpandedChange,
      controls,
      fullWidth = false,
      headingLevel = 3,
      ...rest
    },
    ref,
  ) {
    const [own, setOwn] = useState(defaultExpanded);
    const open = expanded ?? own;
    const hasCount = showCount && count != null && count !== "";
    const Chevron = open ? ChevronDownIcon : ChevronRightIcon;
    return (
      <Heading
        ref={ref}
        as={`h${LEVELS.includes(headingLevel) ? headingLevel : 3}`}
        fill={fullWidth}
        {...rest}
      >
        <Toggle
          type="button"
          aria-label={hasCount ? `${label}, ${countLabel ?? String(count)}` : undefined}
          aria-expanded={open}
          aria-controls={controls}
          onClick={() => {
            if (expanded === undefined) setOwn(!open);
            onExpandedChange?.(!open);
          }}
        >
          <span className="chevron" aria-hidden>
            <Chevron size={16} />
          </span>
          <span className="label">{label}</span>
          {hasCount ? (
            <span className="count" aria-hidden>
              <WizBadge label={String(count)} color="neutral" />
            </span>
          ) : null}
        </Toggle>
      </Heading>
    );
  },
);
