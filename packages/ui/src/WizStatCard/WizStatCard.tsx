"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { ChevronRightIcon } from "@wizdesign/icons/ChevronRightIcon";
import {
  color as c,
  corner,
  ease,
  focusRing,
  space,
  textStyle,
  visuallyHidden,
} from "../theme";
import type { WizStatCardColor, WizStatCardProps } from "./WizStatCard.types";

const TILE = {
  success: { from: "success/bg", to: "success/light", icon: "icon/success" },
  warning: { from: "warning/bg", to: "warning/light", icon: "icon/warning" },
  info: { from: "info/bg", to: "info/light", icon: "icon/info" },
  primary: { from: "primary/bg", to: "primary/light", icon: "primary/on" },
  secondary: { from: "secondary/bg", to: "secondary/light", icon: "secondary/dark" },
} as const;

const Root = styled("div")(({ theme }) => {
  const ring = focusRing(theme, { radius: "md" });
  return {
    ...ring,
    // The ring sits 4 px outside the 1 px border, not the padding box.
    "&:focus-visible::before": { ...(ring["&:focus-visible::before"] as object), inset: -5 },
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    gap: space(theme, "desktop", "component/lg"),
    boxSizing: "border-box",
    // Figma draws the 1 px border inside the frame, so it eats into the 16 px padding.
    padding: `calc(${space(theme, "desktop", "component/lg")} - 1px)`,
    background: c(theme, "background/surface"),
    border: `1px solid ${c(theme, "border/hairline")}`,
    borderRadius: corner(theme, "sm"),
    color: "inherit",
    textDecoration: "none",
    minWidth: 0,
    transition: ease(theme, "background-color"),
    "a&": {
      cursor: "pointer",
      // Hover is pointer only.
      "@media (hover: hover)": { "&:hover": { background: c(theme, "background/hover") } },
    },

    "& .header": {
      display: "flex",
      alignItems: "center",
      gap: space(theme, "desktop", "component/sm"),
      minWidth: 0,
    },
    "& .tile": {
      width: 36,
      height: 36,
      flex: "none",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: corner(theme, "full"),
    },
    "& .label": {
      ...textStyle(theme, "Text/MD/Medium"),
      color: c(theme, "text/secondary"),
      flex: 1,
      minWidth: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    "& .chevron": { flex: "none", color: c(theme, "icon/secondary") },
    "& .value": {
      ...textStyle(theme, "Display/XS/Regular"),
      color: c(theme, "text/primary"),
      whiteSpace: "nowrap",
    },
    "& .sr": visuallyHidden,
  };
});

const Tile = styled("span")<{ tone: WizStatCardColor }>(({ theme, tone }) => {
  const t = TILE[tone] ?? TILE.success;
  return {
    background: `linear-gradient(90deg, ${c(theme, t.from)}, ${c(theme, t.to)})`,
    color: c(theme, t.icon),
  };
});

/**
 * One headline number with its label and a category icon. With `href` the whole card is one
 * link to the list behind the number, named "Total revenue, ₹4.24 lakh"; without it the card is
 * plain text.
 */
export const WizStatCard = forwardRef<HTMLAnchorElement, WizStatCardProps>(function WizStatCard(
  { label, value, valueLabel, icon: Icon, color = "success", href, chevron, ...rest },
  ref,
) {
  const isLink = Boolean(href);
  const showChevron = chevron ?? isLink;
  const tone = color in TILE ? color : "success";
  // A link's name is "label, value" ("Total revenue, ₹4.24 lakh"), not its run-together text.
  const linkProps = isLink ? { href, "aria-label": `${label}, ${valueLabel ?? value}` } : {};
  return (
    <Root
      as={isLink ? "a" : "div"}
      ref={ref as never}
      {...({ ...linkProps, ...rest } as object)}
    >
      <span className="header">
        <Tile className="tile" tone={tone} aria-hidden="true">
          <Icon size={18} />
        </Tile>
        <span className="label">{label}</span>
        {showChevron ? <ChevronRightIcon className="chevron" size={18} /> : null}
      </span>
      {valueLabel ? (
        <>
          <span className="value" aria-hidden="true">
            {value}
          </span>
          <span className="sr">, {valueLabel}</span>
        </>
      ) : (
        <span className="value">{value}</span>
      )}
    </Root>
  );
});
