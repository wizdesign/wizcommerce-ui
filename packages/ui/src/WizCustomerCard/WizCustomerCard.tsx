"use client";

import { forwardRef, useId } from "react";
import { styled } from "@mui/material/styles";
import { CartIcon } from "@wizdesign/icons/CartIcon";
import { ChevronRightIcon } from "@wizdesign/icons/ChevronRightIcon";
import { color as c, corner, space, textStyle, visuallyHidden } from "../theme";
import { WizActionChip } from "../WizActionChip";
import { WizAvatar } from "../WizAvatar";
import { WizBadge } from "../WizBadge";
import { WizButton } from "../WizButton";
import type { WizCustomerCardProps } from "./WizCustomerCard.types";

const oneLine = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
} as const;

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "flex-start",
  gap: space(theme, "desktop", "component/md"),
  boxSizing: "border-box",
  // Figma draws the 1 px border inside the frame, so it eats into the padding.
  padding: `calc(${space(theme, "desktop", "component/lg")} - 1px) calc(${space(theme, "desktop", "layout/xs")} - 1px)`,
  background: c(theme, "background/surface"),
  border: `1px solid ${c(theme, "border/default")}`,
  borderRadius: corner(theme, "sm"),
  minWidth: 0,

  "& .avatar": { flex: "none" },
  "& .content": {
    display: "flex",
    alignItems: "stretch",
    justifyContent: "space-between",
    gap: space(theme, "desktop", "component/xs"),
    flex: 1,
    minWidth: 0,
  },
  "& .details": {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: space(theme, "desktop", "component/xs"),
    flex: 1,
    minWidth: 0,
  },
  "& .name-row": {
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/sm"),
    minHeight: 24,
    maxWidth: "100%",
    minWidth: 0,
  },
  "& .name": {
    ...textStyle(theme, "Text/SM/Medium"),
    ...oneLine,
    color: c(theme, "text/primary"),
    margin: 0,
    minWidth: 0,
  },
  "& .badge": { flex: "none" },
  "& .line": {
    ...textStyle(theme, "Text/SM/Regular"),
    ...oneLine,
    margin: 0,
    maxWidth: "100%",
  },
  "& .code": { color: c(theme, "text/secondary") },
  "& .address": { color: c(theme, "text/tertiary") },
  "& .stats": {
    ...textStyle(theme, "Text/SM/Regular"),
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    columnGap: space(theme, "desktop", "component/sm"),
    color: c(theme, "text/primary"),
    margin: 0,
  },
  "& .dot": {
    width: 4,
    height: 4,
    flex: "none",
    borderRadius: corner(theme, "full"),
    background: c(theme, "icon/disabled"),
  },
  "& .sr": visuallyHidden,
  "& .actions": {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    flex: "none",
  },
  // Figma's View link is 18 px tall; WizButton keeps a 24 px target, so the extra 3 px each side
  // overlaps the padding instead of moving the label.
  "& .view": { marginTop: "auto", marginBottom: -3 },
}));

/** Business initials, as Figma writes them: the first two words ("Oak & Iron Co." → "OI"). */
function businessInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter((w) => /^[\p{L}\p{N}]/u.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/**
 * One customer in a picker or a sales flow: avatar, name and code, address, order stats, and
 * Cart and View actions. The card itself isn't a link; Cart and View are its only controls.
 */
export const WizCustomerCard = forwardRef<HTMLDivElement, WizCustomerCardProps>(
  function WizCustomerCard(
    {
      name,
      code,
      address,
      orders,
      quotes,
      drafts,
      avatar = true,
      avatarSrc,
      avatarInitials,
      avatarColor,
      badge,
      badgeColor = "green",
      onCart,
      cartLabel = "Cart",
      cartAriaLabel,
      onView,
      viewLabel = "View",
      viewAriaLabel,
      headingLevel = 3,
      ...rest
    },
    ref,
  ) {
    const id = useId();
    const level = [2, 3, 4, 5, 6].includes(headingLevel) ? headingLevel : 3;
    const Heading = `h${level}` as "h3";
    const stats = [orders, quotes, drafts].filter((s): s is string => Boolean(s));
    return (
      <Root ref={ref} role="group" aria-labelledby={`${id}-name`} {...rest}>
        {avatar ? (
          <WizAvatar
            className="avatar"
            size="md"
            name={name}
            initials={avatarInitials ?? (businessInitials(name) || undefined)}
            src={avatarSrc}
            color={avatarColor}
            decorative
          />
        ) : null}
        <div className="content">
          <div className="details">
            <div className="name-row">
              <Heading className="name" id={`${id}-name`}>
                {name}
              </Heading>
              {badge ? (
                <WizBadge
                  className="badge"
                  label={badge}
                  type="outlined"
                  size="sm"
                  color={badgeColor}
                  showDotIcon={false}
                />
              ) : null}
            </div>
            {code ? <p className="line code">{code}</p> : null}
            {address ? (
              <p className="line address" title={address}>
                {address}
              </p>
            ) : null}
            {stats.length ? (
              <p className="stats">
                {stats.map((s, i) => (
                  <span key={i} style={{ display: "contents" }}>
                    {i > 0 ? (
                      <>
                        <span className="sr">, </span>
                        <span className="dot" aria-hidden="true" />
                      </>
                    ) : null}
                    <span>{s}</span>
                  </span>
                ))}
              </p>
            ) : null}
          </div>
          {onCart || onView ? (
            <div className="actions">
              {onCart ? (
                <WizActionChip
                  action="view-similar"
                  icon={CartIcon}
                  label={cartLabel}
                  size="sm"
                  aria-label={cartAriaLabel ?? `Start a cart for ${name}`}
                  onClick={onCart}
                />
              ) : null}
              {onView ? (
                <WizButton
                  className="view"
                  variant="tertiary"
                  size="sm"
                  label={viewLabel}
                  iconRight={ChevronRightIcon}
                  aria-label={viewAriaLabel ?? `Open ${name}`}
                  onClick={onView}
                />
              ) : null}
            </div>
          ) : null}
        </div>
      </Root>
    );
  },
);
