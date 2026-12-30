"use client";

import { forwardRef } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, ease, focusRing, omitProps, space, textStyle } from "../theme";
import { WizAvatar } from "../WizAvatar";
import { WizBadge } from "../WizBadge";
import { WizRadio } from "../WizRadio";
import type { WizListItemFormat, WizListItemProps } from "./WizListItem.types";

const FORMATS: unknown[] = ["person", "detail", "status"];

// One row. A link or button row stretches its title's <a>/<button> over the whole row (::after),
// so a click anywhere follows it; the focus ring is drawn against the row. A radio row is itself
// the focusable option.
const Row = styled("li", {
  shouldForwardProp: omitProps("format", "interactive", "selected", "divider"),
})<{ format: WizListItemFormat; interactive: boolean; selected: boolean; divider: boolean }>(
  ({ theme, format, interactive, selected, divider }) => ({
    ...focusRing(theme, { radius: "sm" }),
    display: "flex",
    alignItems: "center",
    boxSizing: "border-box",
    width: "100%",
    minWidth: 0,
    listStyle: "none",
    margin: 0,
    color: c(theme, "text/primary"),
    transition: ease(theme, "background-color"),
    ...(format === "person"
      ? {
          gap: space(theme, "desktop", "component/md"),
          padding: `${space(theme, "desktop", "component/sm")} ${space(theme, "desktop", "component/lg")}`,
          borderRadius: corner(theme, "sm"),
        }
      : format === "detail"
        ? {
            gap: space(theme, "desktop", "component/md"),
            padding: `${space(theme, "desktop", "component/md")} 0`,
            borderRadius: corner(theme, "sm"),
          }
        : {
            justifyContent: "space-between",
            gap: space(theme, "desktop", "component/md"),
            padding: `${space(theme, "desktop", "component/sm")} 0`,
          }),
    ...(selected ? { background: c(theme, "background/selected") } : {}),
    ...(interactive
      ? {
          cursor: "pointer",
          ...(selected
            ? {}
            : {
                "@media (hover: hover)": {
                  "&:hover": { background: c(theme, "background/hover") },
                },
                // Keyboard focus shows the Hover fill as well as the ring (doc 06).
                "&:focus-visible, &:has(.action:focus-visible)": {
                  background: c(theme, "background/hover"),
                },
              }),
        }
      : {}),
    ...(divider
      ? {
          "&::after": {
            content: '""',
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 1,
            background: c(theme, "border/hairline"),
            pointerEvents: "none",
          },
        }
      : {}),
    "& .content": {
      display: "flex",
      flexDirection: "column",
      gap: space(theme, "desktop", "component/xs"),
      flex: "1 1 0",
      minWidth: 0,
    },
    "& .titleRow": {
      display: "flex",
      alignItems: "center",
      gap: space(theme, "desktop", "component/sm"),
      minWidth: 0,
    },
    "& .title": {
      ...textStyle(theme, format === "status" ? "Text/MD/Regular" : "Text/SM/Medium"),
      minWidth: 0,
      margin: 0,
      overflow: "hidden",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
      color: c(theme, "text/primary"),
    },
    "& .action": {
      // The ring and the click layer belong to the row, not the text.
      outline: "none",
      position: "static",
      display: "block",
      padding: 0,
      border: 0,
      background: "none",
      font: "inherit",
      color: "inherit",
      textAlign: "start",
      textDecoration: "none",
      cursor: "pointer",
      overflow: "hidden",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
      "&::after": { content: '""', position: "absolute", inset: 0 },
      "&:focus-visible::before": {
        content: '""',
        position: "absolute",
        inset: -4,
        border: `2px solid ${c(theme, "border/focus")}`,
        borderRadius: format === "status" ? 0 : corner(theme, "sm"),
        pointerEvents: "none",
      },
    },
    "& .subtitleRow": {
      display: "flex",
      alignItems: "center",
      // Figma: a plain 10 px gap between the inline badge and the subtitle (not a token).
      gap: `calc(${space(theme, "desktop", "component/sm")} + 2px)`,
      minWidth: 0,
    },
    "& .subtitle": {
      ...textStyle(theme, "Text/SM/Regular"),
      minWidth: 0,
      overflow: "hidden",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
      color: c(theme, "text/secondary"),
    },
    "& .badge": { flexShrink: 0 },
    "& .trailing": {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-end",
      gap: 3,
      flexShrink: 0,
    },
    "& .tag": { ...textStyle(theme, "Text/SM/Medium"), color: c(theme, "text/primary") },
    "& .date": { ...textStyle(theme, "Text/XS/Regular"), color: c(theme, "text/tertiary") },
    "& .radio": { flexShrink: 0, pointerEvents: "none" },
  }),
);

/**
 * One row in a list: a person, a record with a tag and date, or a name with a status. Rows stack
 * flush in a `<ul>` (or a `role="listbox"` picker with `radio`); hover and selection tint the row.
 */
export const WizListItem = forwardRef<HTMLLIElement, WizListItemProps>(function WizListItem(
  {
    format: formatProp = "person",
    title,
    subtitle,
    avatar,
    badge,
    badgeColor = "green",
    tag,
    date,
    divider = false,
    selected = false,
    radio = false,
    href,
    onClick,
    ...rest
  },
  ref,
) {
  const format: WizListItemFormat = FORMATS.includes(formatProp) ? formatProp : "person";
  const isOption = radio && format === "person";
  const interactive = isOption || href !== undefined || onClick !== undefined;

  // The title is the row's link or button text, so the whole row reads as one control.
  const titleText =
    !isOption && href !== undefined ? (
      <a
        className="action"
        href={href}
        onClick={onClick}
        aria-current={selected ? true : undefined}
      >
        {title}
      </a>
    ) : !isOption && onClick ? (
      <button
        type="button"
        className="action"
        onClick={onClick}
        aria-current={selected ? true : undefined}
      >
        {title}
      </button>
    ) : (
      title
    );
  const titleEl = <span className="title">{titleText}</span>;
  const badgeEl = (type: "filled" | "inline") =>
    badge ? (
      <WizBadge
        className="badge"
        label={badge}
        color={badgeColor}
        type={type}
        size={type === "inline" ? "md" : "sm"}
      />
    ) : null;

  const optionProps = isOption
    ? {
        role: "option" as const,
        "aria-selected": selected,
        tabIndex: rest.tabIndex ?? -1,
        onClick,
      }
    : {};

  return (
    <Row
      ref={ref}
      format={format}
      interactive={interactive}
      selected={selected}
      divider={divider}
      {...rest}
      {...optionProps}
    >
      {format === "person" && (
        <>
          {avatar === false
            ? null
            : (avatar ?? <WizAvatar name={title} size="md" decorative />)}
          <span className="content">
            <span className="titleRow">
              {titleEl}
              {badgeEl("filled")}
            </span>
            {subtitle ? <span className="subtitle">{subtitle}</span> : null}
          </span>
          {isOption ? (
            // The option itself carries aria-selected; the radio only draws it.
            <span className="radio" aria-hidden>
              <WizRadio checked={selected} readOnly tabIndex={-1} />
            </span>
          ) : null}
        </>
      )}
      {format === "detail" && (
        <>
          <span className="content">
            <span className="titleRow">{titleEl}</span>
            {badge || subtitle ? (
              <span className="subtitleRow">
                {badgeEl("inline")}
                {subtitle ? <span className="subtitle">{subtitle}</span> : null}
              </span>
            ) : null}
          </span>
          {tag || date ? (
            <span className="trailing">
              {tag ? <span className="tag">{tag}</span> : null}
              {date ? <span className="date">{date}</span> : null}
            </span>
          ) : null}
        </>
      )}
      {format === "status" && (
        <>
          {titleEl}
          {badgeEl("filled")}
        </>
      )}
    </Row>
  );
});
