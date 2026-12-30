"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import {
  color as c,
  corner,
  ease,
  focusRing,
  space,
  textStyle,
  visuallyHidden,
} from "../theme";
import { WizCardBrand } from "../WizCardBrand";
import type { WizCardBrandName } from "../WizCardBrand";
import type { WizPaymentMethodProps } from "./WizPaymentMethod.types";

const Root = styled("label")(({ theme }) => {
  const ring = focusRing(theme, { radius: "sm" });
  return {
    ...ring,
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/md"),
    boxSizing: "border-box",
    minWidth: 0,
    // Figma draws the 1 px border inside the frame, so it eats into the 8 · 16 padding.
    padding: `calc(${space(theme, "desktop", "component/sm")} - 1px) calc(${space(theme, "desktop", "layout/xs")} - 1px)`,
    background: c(theme, "background/surface"),
    border: `1px solid ${c(theme, "border/default")}`,
    borderRadius: corner(theme, "sm"),
    transition: ease(theme, "background-color", "border-color"),
    "&[data-selectable]": { cursor: "pointer" },
    "&[data-checked]": {
      background: c(theme, "primary/bg"),
      borderColor: c(theme, "primary/main"),
    },
    // The radio is hidden; its focus ring goes round the whole row.
    "&:has(input:focus-visible)::before": ring["&:focus-visible::before"],
    "&:has(input:disabled)": { cursor: "not-allowed", opacity: 0.5 },

    "& input, & .sr": visuallyHidden,
    "& .card": {
      ...textStyle(theme, "Text/MD/Regular"),
      color: c(theme, "text/primary"),
      flex: 1,
      minWidth: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    "& .brand": { flex: "none" },
  };
});

const BRAND_NAMES: Record<Exclude<WizCardBrandName, "other">, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  rupay: "RuPay",
};

export const WizPaymentMethod = forwardRef<HTMLLabelElement, WizPaymentMethodProps>(
  function WizPaymentMethod(
    { last4, brand, brandLabel, label, name, value, checked, onChange, inputProps, ...rest },
    ref,
  ) {
    const text = label ?? `Ending in ${last4}`;
    const network =
      brand === "other" || !(brand in BRAND_NAMES)
        ? (brandLabel ?? "Card")
        : BRAND_NAMES[brand as keyof typeof BRAND_NAMES];
    // "Visa ending in 0940": the network first, then the visible text.
    const fullName = `${network} ${text.charAt(0).toLowerCase()}${text.slice(1)}`;
    const selectable = name !== undefined;

    return (
      <Root
        ref={ref}
        // A read-only row has no control to label, so it isn't a <label>.
        as={selectable ? "label" : "div"}
        data-selectable={selectable || undefined}
        data-checked={checked || undefined}
        {...rest}
      >
        {selectable ? (
          <input
            type="radio"
            name={name}
            value={value ?? last4}
            checked={checked ?? false}
            onChange={onChange ?? (() => {})}
            aria-label={fullName}
            {...inputProps}
          />
        ) : (
          <span className="sr">{fullName}</span>
        )}
        {/* The radio's name (or the hidden text) already says the network and the ending. */}
        <span className="card" aria-hidden>
          {text}
        </span>
        <WizCardBrand className="brand" brand={brand} label={brandLabel} aria-hidden />
      </Root>
    );
  },
);
