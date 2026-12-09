"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color, textStyle } from "../theme";
import { cardLogos } from "./logos.generated";
import type { WizCardBrandProps } from "./WizCardBrand.types";

// Each logo's box inside the 56 × 24 frame, sized in Figma so they read at the same weight.
const LOGO = {
  visa: { alt: "Visa", w: 52, h: 17 },
  mastercard: { alt: "Mastercard", w: 32, h: 20 },
  rupay: { alt: "RuPay", w: 56, h: 14.5 },
} as const;

const Box = styled("span")({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  minWidth: 56,
  height: 24,
  "& img": { display: "block", objectFit: "contain" },
});
const Label = styled("span")(({ theme }) => ({
  ...textStyle(theme, "Text/SM/Semibold"),
  flex: 1,
  textAlign: "left",
  color: color(theme, "info/text"),
}));

/** Card network mark for payment UI. The logo's alt text names the network. */
export const WizCardBrand = forwardRef<HTMLSpanElement, WizCardBrandProps>(
  function WizCardBrand({ brand, label = "AMEX", ...rest }, ref) {
    if (brand === "other" || !(brand in LOGO))
      return (
        <Box ref={ref} {...rest}>
          <Label>{label}</Label>
        </Box>
      );
    const l = LOGO[brand as keyof typeof LOGO];
    return (
      <Box ref={ref} {...rest}>
        <img src={cardLogos[brand]} alt={l.alt} width={l.w} height={l.h} />
      </Box>
    );
  },
);
