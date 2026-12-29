"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { CheckIcon } from "@wizdesign/icons/CheckIcon";
import { ChevronRightIcon } from "@wizdesign/icons/ChevronRightIcon";
import { color, focusRing, omitProps, space, textStyle, visuallyHidden } from "../theme";
import type { Theme } from "@mui/material/styles";
import type { WizVariantBarProps } from "./WizVariantBar.types";

type Layout = NonNullable<WizVariantBarProps["layout"]>;

// Measured from the Figma variants (56067:395314). Web: 48 px, padding 12 / 16, stretches.
// Mobile: 36 px, padding 8 / 16, hugs. success/bg fill, no radius, no hover or pressed style.
const bar = (theme: Theme, layout: Layout) =>
  ({
    display: layout === "web" ? "flex" : "inline-flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/sm"),
    boxSizing: "border-box",
    width: layout === "web" ? "100%" : undefined,
    minHeight: layout === "web" ? 48 : 36,
    padding: `${space(theme, "desktop", layout === "web" ? "component/md" : "component/sm")} ${space(theme, "desktop", "component/lg")}`,
    margin: 0,
    border: 0,
    borderRadius: 0,
  }) as const;

const Root = styled("div", { shouldForwardProp: omitProps("layout") })<{ layout: Layout }>(
  ({ theme, layout }) => ({
    ...bar(theme, layout),
    background: color(theme, "success/bg"),
    color: color(theme, "text/primary"),
    "& .sr": visuallyHidden,
    "& svg": { flexShrink: 0, color: color(theme, "icon/primary") },
  }),
);

// Mobile: the whole pill is the one control.
const BarAction = styled("button", { shouldForwardProp: omitProps("layout") })<{
  layout: Layout;
}>(({ theme, layout }) => ({
  ...bar(theme, layout),
  ...focusRing(theme),
  appearance: "none",
  font: "inherit",
  textAlign: "left",
  textDecoration: "none",
  cursor: "pointer",
  background: color(theme, "success/bg"),
  color: color(theme, "text/primary"),
  "& .sr": visuallyHidden,
  "& svg": { flexShrink: 0, color: color(theme, "icon/primary") },
}));

const Count = styled("span", { shouldForwardProp: omitProps("grow") })<{ grow: boolean }>(
  ({ theme, grow }) => ({
    ...textStyle(theme, "Text/SM/Medium"),
    flex: grow ? "1 1 auto" : "0 1 auto",
    minWidth: 0,
  }),
);

// Web: underlined at rest so the affordance doesn't rely on the chevron alone.
const Link = styled("a")(({ theme }) => ({
  ...textStyle(theme, "Text/SM/Medium"),
  ...focusRing(theme),
  display: "inline-flex",
  alignItems: "center",
  gap: space(theme, "desktop", "component/xs"),
  flexShrink: 0,
  appearance: "none",
  border: 0,
  margin: 0,
  padding: 0,
  background: "none",
  cursor: "pointer",
  whiteSpace: "nowrap",
  color: color(theme, "text/primary"),
  "& > span": { textDecoration: "underline" },
}));

/**
 * The variant-progress banner on product pages: "0/3 variants added" with a shortcut into the
 * variant table. A nudge, not a warning: for errors use WizAlert. Sits directly under the section
 * it reports on; at n/n show `status="complete"` briefly, then remove it.
 */
export const WizVariantBar = forwardRef<HTMLDivElement, WizVariantBarProps>(
  function WizVariantBar(
    {
      count,
      layout: layoutProp = "web",
      status = "in-progress",
      completeLabel = "All variants added",
      linkLabel = "Add variants",
      showLink = true,
      href,
      onAddVariants,
      ...rest
    },
    ref,
  ) {
    const layout: Layout = layoutProp === "mobile" ? "mobile" : "web";
    const complete = status === "complete";
    const live = { "aria-live": "polite" as const };

    if (complete) {
      return (
        <Root ref={ref} layout={layout} {...rest}>
          <CheckIcon size={16} aria-hidden />
          <Count grow={layout === "web"} {...live}>
            {completeLabel}
          </Count>
        </Root>
      );
    }

    // Mobile: the whole bar is the button (or link), named by its destination plus the count.
    if (layout === "mobile" && (href || onAddVariants)) {
      return (
        <div ref={ref} {...rest}>
          <BarAction
            layout={layout}
            {...(href ? { as: "a" as const, href } : { type: "button" as const })}
            onClick={onAddVariants}
          >
            <span className="sr">{linkLabel}: </span>
            <Count grow={false} {...live}>
              {count}
            </Count>
          </BarAction>
        </div>
      );
    }

    return (
      <Root ref={ref} layout={layout} {...rest}>
        <Count grow={layout === "web"} {...live}>
          {count}
        </Count>
        {layout === "web" && showLink ? (
          <Link
            {...(href ? { href } : { as: "button" as const, type: "button" as const })}
            onClick={onAddVariants}
          >
            <span>{linkLabel}</span>
            <ChevronRightIcon size={16} aria-hidden />
          </Link>
        ) : null}
      </Root>
    );
  },
);
