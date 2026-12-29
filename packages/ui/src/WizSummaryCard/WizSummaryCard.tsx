"use client";

import { forwardRef, useId } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, space, textStyle, visuallyHidden } from "../theme";
import { WizBadge } from "../WizBadge";
import type { WizSummaryCardProps, WizSummaryCardTone } from "./WizSummaryCard.types";

const TONES: WizSummaryCardTone[] = ["success", "warning", "error"];
const DOT = { success: "success/main", warning: "warning/main", error: "error/main" } as const;

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: space(theme, "desktop", "component/lg"),
  boxSizing: "border-box",
  // Figma counts this card's 1 px border outside its 16 px padding: content starts at 17.
  padding: space(theme, "desktop", "component/lg"),
  background: c(theme, "background/surface"),
  border: `1px solid ${c(theme, "border/hairline")}`,
  borderRadius: corner(theme, "sm"),
  minWidth: 0,

  "& .content": {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: space(theme, "desktop", "component/md"),
    maxWidth: "100%",
  },
  "& .title": {
    ...textStyle(theme, "Text/XS/Medium"),
    color: c(theme, "text/secondary"),
    margin: 0,
  },
  "& .value-row": {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: space(theme, "desktop", "component/sm"),
    margin: 0,
  },
  "& .value": {
    ...textStyle(theme, "Display/SM/Book"),
    color: c(theme, "text/primary"),
  },
  "& .badge": { flex: "none" },
  "& .sr": visuallyHidden,
  "& .legend": {
    display: "flex",
    flexWrap: "wrap",
    gap: space(theme, "desktop", "component/sm"),
    listStyle: "none",
    margin: 0,
    padding: 0,
    alignSelf: "stretch",
  },
  "& .item": {
    ...textStyle(theme, "Text/XS/Regular"),
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/sm"),
    color: c(theme, "text/secondary"),
  },
  "& .dot": {
    width: 8,
    height: 8,
    flex: "none",
    borderRadius: corner(theme, "full"),
  },
  "& .item-value": {
    ...textStyle(theme, "Text/XS/Semibold"),
    color: c(theme, "text/primary"),
  },
  "& .footer": {
    ...textStyle(theme, "Text/XS/Regular"),
    color: c(theme, "text/secondary"),
    margin: 0,
  },
}));

const Dot = styled("span")<{ tone: WizSummaryCardTone }>(({ theme, tone }) => ({
  background: c(theme, DOT[tone] ?? DOT.success),
}));

/**
 * One total with its change (a badge), how it splits (a legend) and a short footnote. Not
 * interactive: it isn't a link and has no hover or focus.
 */
export const WizSummaryCard = forwardRef<HTMLDivElement, WizSummaryCardProps>(
  function WizSummaryCard(
    { title, value, valueLabel, badge, badgeColor = "neutral", legend, footer, ...rest },
    ref,
  ) {
    const id = useId();
    const items = (legend ?? []).slice(0, 3);
    return (
      <Root ref={ref} role="group" aria-labelledby={`${id}-title`} {...rest}>
        <div className="content">
          <p className="title" id={`${id}-title`}>
            {title}
          </p>
          <p className="value-row">
            {valueLabel ? (
              <>
                <span className="value" aria-hidden="true">
                  {value}
                </span>
                <span className="sr">{valueLabel}</span>
              </>
            ) : (
              <span className="value">{value}</span>
            )}
            {badge ? (
              <>
                <span className="sr">, </span>
                <WizBadge
                  className="badge"
                  label={badge}
                  type="filled"
                  size="sm"
                  color={badgeColor}
                />
              </>
            ) : null}
          </p>
        </div>
        {items.length ? (
          <ul className="legend">
            {items.map((it, i) => (
              <li className="item" key={i}>
                <Dot
                  className="dot"
                  tone={TONES.includes(it.tone!) ? it.tone! : TONES[i]!}
                  aria-hidden="true"
                />
                <span>{it.label}</span>
                <span className="sr">: </span>
                <span className="item-value">{it.value}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {footer ? <p className="footer">{footer}</p> : null}
      </Root>
    );
  },
);
