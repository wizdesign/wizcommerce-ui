"use client";

import { forwardRef, useId } from "react";
import { styled } from "@mui/material/styles";
import { PencilIcon } from "@wizdesign/icons/PencilIcon";
import { color as c, corner, focusRing, space, textStyle } from "../theme";
import { WizButton } from "../WizButton";
import type { WizAddressCardProps } from "./WizAddressCard.types";

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: space(theme, "desktop", "component/sm"),
  minWidth: 0,

  "& .title": {
    ...textStyle(theme, "Text/SM/Semibold"),
    color: c(theme, "text/primary"),
    margin: 0,
  },
  "& .card": {
    display: "flex",
    flexDirection: "column",
    gap: space(theme, "desktop", "component/md"),
    boxSizing: "border-box",
    // Figma draws the 1 px border inside the frame, so it eats into the 16 px padding.
    padding: `calc(${space(theme, "desktop", "component/lg")} - 1px)`,
    background: c(theme, "background/surface"),
    border: `1px solid ${c(theme, "border/default")}`,
    borderRadius: corner(theme, "sm"),
    minWidth: 0,
  },
  "& .header": {
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/lg"),
    minWidth: 0,
  },
  "& .name": {
    ...textStyle(theme, "Text/SM/Semibold"),
    color: c(theme, "text/primary"),
    flex: 1,
    minWidth: 0,
    margin: 0,
    overflowWrap: "anywhere",
  },
  "& .edit": { flex: "none" },
  // The details are contact information, so they sit in an <address>, read in order.
  "& .details": {
    display: "flex",
    flexDirection: "column",
    gap: space(theme, "desktop", "component/xs"),
    margin: 0,
    fontStyle: "normal",
    minWidth: 0,
  },
  "& .line": {
    ...textStyle(theme, "Text/SM/Regular"),
    color: c(theme, "text/secondary"),
    margin: 0,
    overflowWrap: "anywhere",
  },
  // One text block with line breaks, so it copies as a postal address.
  "& .postal": { whiteSpace: "pre-line" },
  // Links keep the text colour and only underline on hover or focus.
  "& .line a": {
    color: "inherit",
    textDecoration: "none",
    ...focusRing(theme),
    "&:hover, &:focus-visible": { textDecoration: "underline" },
  },
}));

// "Billing address" → "billing address", but "VIP contact" and "PO address" stay as written.
const lowerFirst = (s: string) =>
  /^\p{Lu}\p{Ll}/u.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;

// A dialable tel: URL. An extension ("ext. 12", "x12", "#12") goes after ";ext=" (RFC 3966)
// instead of being glued onto the number.
function telHref(phone: string): string | undefined {
  const m = phone.match(/^(.*?)\s*(?:ext\.?|extension|x|#)\s*(\d+)\s*$/i);
  const number = (m?.[1] ?? phone).replace(/[^\d+]/g, "");
  if (!number) return undefined;
  return `tel:${number}${m?.[2] ? `;ext=${m[2]}` : ""}`;
}

export const WizAddressCard = forwardRef<HTMLDivElement, WizAddressCardProps>(
  function WizAddressCard(
    {
      type = "contact",
      title,
      headingLevel = 3,
      name,
      role,
      email,
      address,
      phone,
      links = true,
      onEdit,
      editLabel,
      ...rest
    },
    ref,
  ) {
    const titleId = useId();
    const Heading = `h${[2, 3, 4, 5, 6].includes(headingLevel) ? headingLevel : 3}` as const;
    const contact = type !== "address";
    const tel = phone ? telHref(phone) : undefined;

    return (
      <Root
        ref={ref}
        role="group"
        aria-labelledby={title && !rest["aria-label"] ? titleId : undefined}
        {...rest}
      >
        {title ? (
          <Heading id={titleId} className="title">
            {title}
          </Heading>
        ) : null}
        <div className="card">
          <div className="header">
            <p className="name">{name}</p>
            {onEdit ? (
              <WizButton
                className="edit"
                variant="primary"
                surface="inverse"
                size="sm"
                iconOnly
                iconLeft={PencilIcon}
                aria-label={editLabel ?? `Edit ${title ? lowerFirst(title) : name}`}
                onClick={onEdit}
              />
            ) : null}
          </div>
          <address className="details">
            {contact && role ? <p className="line">{role}</p> : null}
            {contact && email ? (
              <p className="line">{links ? <a href={`mailto:${email}`}>{email}</a> : email}</p>
            ) : null}
            {!contact && address ? <p className="line postal">{address}</p> : null}
            {phone ? (
              <p className="line">{links && tel ? <a href={tel}>{phone}</a> : phone}</p>
            ) : null}
          </address>
        </div>
      </Root>
    );
  },
);
