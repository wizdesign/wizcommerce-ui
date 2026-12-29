"use client";

import { forwardRef, useState } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, insideStroke, omitProps } from "../theme";
import { PhotoIcon } from "@wizdesign/icons/PhotoIcon";
import type { WizImageProps, WizImageType } from "./WizImage.types";

const SIZE: Record<WizImageType, { w: number; h: number; icon: number }> = {
  thumbnail: { w: 56, h: 56, icon: 16 },
  row: { w: 88, h: 88, icon: 24 },
  "category-card": { w: 168, h: 140, icon: 40 },
  card: { w: 288, h: 240, icon: 48 },
  "wizpilot-card": { w: 312, h: 168, icon: 48 },
  main: { w: 672, h: 504, icon: 48 },
};

const Root = styled("span", { shouldForwardProp: omitProps("size", "fit", "border") })<{
  size: WizImageType;
  fit: "cover" | "contain";
  border: boolean;
}>(({ theme, size, fit, border }) => {
  const s = SIZE[size] ?? SIZE.row;
  return {
    ...(border ? insideStroke(theme, "border/hairline") : {}),
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxSizing: "border-box",
    width: s.w,
    height: s.h,
    overflow: "hidden",
    verticalAlign: "top",
    borderRadius: corner(theme, "none"),
    // Shows while the image loads, and behind a logo that doesn't fill the frame.
    background: c(theme, "background/muted"),
    color: c(theme, "icon/secondary"),
    "& > img": { width: "100%", height: "100%", objectFit: fit, display: "block" },
  };
});

/**
 * A fixed-size product image. Photos fill the frame; logos fit inside it. With no image, or one
 * that fails to load, it shows a muted empty state with an image icon. Not focusable: put links
 * and buttons on the card around it.
 */
export const WizImage = forwardRef<HTMLSpanElement, WizImageProps>(function WizImage(
  {
    src,
    alt,
    type = "row",
    fit = "cover",
    border = false,
    empty = false,
    emptyLabel = "Image unavailable",
    imgProps,
    ...rest
  },
  ref,
) {
  const [failed, setFailed] = useState<string | undefined>();
  const size = SIZE[type] ? type : "row";
  const showImage = !empty && !!src && failed !== src;
  return (
    <Root
      ref={ref}
      size={size}
      fit={fit === "contain" ? "contain" : "cover"}
      border={border}
      {...(showImage
        ? {}
        : alt === ""
          ? // Decorative (the name is written beside it): stay silent, like an <img alt="">.
            { "aria-hidden": true }
          : { role: "img", "aria-label": emptyLabel })}
      {...rest}
    >
      {showImage ? (
        <img
          {...imgProps}
          src={src}
          alt={alt}
          onError={(e) => {
            setFailed(src);
            imgProps?.onError?.(e);
          }}
        />
      ) : (
        <PhotoIcon size={SIZE[size].icon} aria-hidden />
      )}
    </Root>
  );
});
