"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, omitProps, space, stroke, strokeLayer, textStyle } from "../theme";
import type { SpaceToken, TextStyleName } from "../theme";
import type { WizVariantSwatchProps } from "./WizVariantSwatch.types";

type Size = "sm" | "md" | "lg";
const TILE: Record<Size, number> = { sm: 40, md: 60, lg: 80 };
const TEXT: Record<Size, { h: number; style: TextStyleName; padX: SpaceToken }> = {
  sm: { h: 36, style: "Text/SM/Regular", padX: "component/md" },
  md: { h: 40, style: "Text/MD/Regular", padX: "component/lg" },
  lg: { h: 44, style: "Text/LG/Regular", padX: "component/xl" },
};

const Root = styled("button", {
  shouldForwardProp: omitProps("size", "kind", "on", "soldOut"),
})<{
  size: Size;
  kind: "image" | "color" | "text";
  on: boolean;
  soldOut: boolean;
}>(({ theme, size, kind, on, soldOut }) => {
  const tile = TILE[size] ?? TILE.md;
  const t = TEXT[size] ?? TEXT.md;
  return {
    appearance: "none",
    border: 0,
    margin: 0,
    padding: 0,
    background: "none",
    outline: "none",
    cursor: soldOut ? "default" : "pointer",
    display: "inline-flex",
    flexDirection: "column",
    alignItems: "center",
    gap: space(theme, "desktop", "component/sm"),
    ...(kind === "text" ? {} : { width: tile }),
    "& .tile": {
      ...strokeLayer(),
      ...stroke(
        theme,
        soldOut ? "border/default" : on ? "border/bold" : "border/strong",
        on ? 2 : 1,
      ),
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxSizing: "border-box",
      borderRadius: corner(theme, "xs"),
      overflow: "visible",
      ...(kind === "text"
        ? {
            ...textStyle(theme, t.style),
            height: t.h,
            padding: `0 ${space(theme, "desktop", t.padX)}`,
            whiteSpace: "nowrap",
            color: c(theme, soldOut ? "text/disabled" : "text/primary"),
          }
        : { width: tile, height: tile, background: c(theme, "background/canvas") }),
    },
    "& .tile img": {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      borderRadius: "inherit",
      display: "block",
    },
    "& .strike": {
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      overflow: "visible",
      pointerEvents: "none",
      color: c(theme, "border/strong"),
    },
    "& .name": {
      ...textStyle(theme, "Text/XS/Regular"),
      maxWidth: "100%",
      ...(kind === "text" ? {} : { width: "100%", textAlign: "center" }),
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      color: c(theme, soldOut ? "text/disabled" : on ? "text/primary" : "text/secondary"),
    },
    // Focus: the 2 px ring goes round the tile only, 2 px away.
    "&:focus-visible .tile::before": {
      content: '""',
      position: "absolute",
      inset: -4,
      border: `2px solid ${c(theme, "border/focus")}`,
      borderRadius: corner(theme, "sm"),
      pointerEvents: "none",
    },
  };
});

/**
 * A product variant to pick (colour, finish, size): role="radio" with aria-checked inside a
 * role="radiogroup" named by its heading. Unavailable swatches stay focusable but can't be chosen.
 */
export const WizVariantSwatch = forwardRef<HTMLButtonElement, WizVariantSwatchProps>(
  function WizVariantSwatch(
    {
      content,
      label,
      showLabel = true,
      caption,
      src,
      swatch,
      size = "md",
      selected = false,
      unavailable = false,
      type = "button",
      onClick,
      ...rest
    },
    ref,
  ) {
    return (
      <Root
        ref={ref}
        type={type}
        role="radio"
        aria-checked={selected}
        aria-disabled={unavailable || undefined}
        aria-label={unavailable ? `${label}, sold out` : label}
        size={size}
        kind={content}
        on={selected}
        soldOut={unavailable}
        onClick={(e) => {
          if (unavailable) e.preventDefault();
          else onClick?.(e);
        }}
        {...rest}
      >
        <span
          className="tile"
          aria-hidden
          style={content === "color" && swatch ? { background: swatch } : undefined}
        >
          {content === "image" && src ? <img src={src} alt="" /> : null}
          {content === "text" ? label : null}
          {unavailable ? (
            <svg className="strike" viewBox="0 0 100 100" preserveAspectRatio="none">
              <line
                x1="0"
                y1="100"
                x2="100"
                y2="0"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          ) : null}
        </span>
        {showLabel ? (
          <span className="name" aria-hidden>
            {content === "text" ? caption : label}
          </span>
        ) : null}
      </Root>
    );
  },
);
