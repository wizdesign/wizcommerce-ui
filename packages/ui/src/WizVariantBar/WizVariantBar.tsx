"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { CheckIcon } from "@wizdesign/icons/CheckIcon";
import { ChevronRightIcon } from "@wizdesign/icons/ChevronRightIcon";
import { color, focusRing, omitProps, space, textStyle, visuallyHidden } from "../theme";
import type { Theme } from "@mui/material/styles";
import type { WizVariantBarProps } from "./WizVariantBar.types";

type Layout = NonNullable<WizVariantBarProps["layout"]>;

// Measured from the Figma variants (56067:395314, republished 29 Dec). Web: 48 px, padding
// 12 / 16. Mobile: 36 px, padding 8 / 16, a chevron on the right. Both fill their container.
// success/bg fill, no radius, no hover or pressed style.
const bar = (theme: Theme, layout: Layout) =>
  ({
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/sm"),
    boxSizing: "border-box",
    width: "100%",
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

// Mobile keeps the live text outside the button, in one element that stays for as long as the bar
// does: only its text changes, so "All variants added" is announced.
const MobileWrap = styled("div")({ width: "100%", "& > .sr": visuallyHidden });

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
    const actionable = !complete && showLink && !!(href || onAddVariants);
    const text = complete ? completeLabel : count;
    const action = href
      ? { as: "a" as const, href, onClick: onAddVariants }
      : { as: "button" as const, type: "button" as const, onClick: onAddVariants };

    if (layout === "mobile") {
      return (
        <MobileWrap ref={ref} {...rest}>
          <span className="sr" aria-live="polite">
            {text}
          </span>
          {actionable ? (
            // The whole bar is the control, named by its destination plus the count.
            <BarAction layout={layout} {...action}>
              <span className="sr">{linkLabel}: </span>
              <Count grow>{count}</Count>
              <ChevronRightIcon size={16} aria-hidden />
            </BarAction>
          ) : (
            <Root layout={layout} aria-hidden>
              {complete ? <CheckIcon size={16} /> : null}
              <Count grow>{text}</Count>
            </Root>
          )}
        </MobileWrap>
      );
    }

    // Web: the visible text is the live element; it keeps its place in the tree across status
    // changes, so it is the same element before and after.
    return (
      <Root ref={ref} layout={layout} {...rest}>
        {complete ? <CheckIcon size={16} aria-hidden /> : null}
        <Count grow aria-live="polite">
          {text}
        </Count>
        {actionable ? (
          <Link {...action}>
            <span>{linkLabel}</span>
            <ChevronRightIcon size={16} aria-hidden />
          </Link>
        ) : null}
      </Root>
    );
  },
);
