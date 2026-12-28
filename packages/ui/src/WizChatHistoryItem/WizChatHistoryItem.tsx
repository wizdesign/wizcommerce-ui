"use client";

import { forwardRef, useId, useRef, useState } from "react";
import { styled } from "@mui/material/styles";
import { DotsVerticalIcon } from "@wizdesign/icons/DotsVerticalIcon";
import { MessageCircleIcon } from "@wizdesign/icons/MessageCircleIcon";
import { PencilIcon } from "@wizdesign/icons/PencilIcon";
import { TrashIcon } from "@wizdesign/icons/TrashIcon";
import { color as c, corner, focusRing, space, textStyle } from "../theme";
import { WizButton } from "../WizButton";
import { WizDropdownMenu } from "../WizDropdownMenu";
import { WizMenuItem } from "../WizMenuItem";
import type { WizChatHistoryItemProps } from "./WizChatHistoryItem.types";

const Root = styled("li")(({ theme }) => {
  const ring = focusRing(theme, { radius: "sm" });
  return {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/md"),
    boxSizing: "border-box",
    minHeight: 48,
    margin: 0,
    padding: `${space(theme, "desktop", "component/sm")} ${space(theme, "desktop", "component/md")}`,
    listStyle: "none",
    borderRadius: corner(theme, "sm"),
    minWidth: 0,

    // Hover: pointer or focus anywhere in the row. Active keeps its own fill.
    "&:hover, &:focus-within": { background: c(theme, "background/hover") },
    "&[data-active]": { background: c(theme, "background/selected") },
    // The row link's focus ring goes round the whole row.
    "&:has(.action:focus-visible)::before": ring["&:focus-visible::before"],

    "& .icon": { flex: "none", display: "flex", color: c(theme, "icon/secondary") },
    "& .action": {
      ...textStyle(theme, "Text/SM/Regular"),
      color: c(theme, "text/primary"),
      flex: 1,
      minWidth: 0,
      margin: 0,
      padding: 0,
      border: 0,
      background: "none",
      textAlign: "left",
      textDecoration: "none",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
      cursor: "pointer",
      outline: "none",
      // The click area covers the whole row.
      "&::after": { content: '""', position: "absolute", inset: 0 },
    },
    "&[data-active] .action": textStyle(theme, "Text/SM/Medium"),
    "& .time": {
      ...textStyle(theme, "Text/XS/Regular"),
      color: c(theme, "text/tertiary"),
      flex: "none",
      whiteSpace: "nowrap",
      textAlign: "right",
    },
    "&[data-active] .time": { color: c(theme, "text/secondary") },

    // The bare ⋮ shows in place of the time on hover, focus or while its menu is open. Until then
    // it waits invisibly over the time, still in the tab order and the accessibility tree, so
    // keyboard and screen reader users can reach it. Touch has no hover: always shown there.
    "& .menu": {
      flex: "none",
      position: "absolute",
      zIndex: 1,
      right: space(theme, "desktop", "component/md"),
      top: "50%",
      transform: "translateY(-50%)",
      borderRadius: 0,
      background: "transparent",
      opacity: 0,
      pointerEvents: "none",
    },
    "&:hover .menu, &:focus-within .menu, & .menu[aria-expanded='true']": {
      position: "relative",
      right: "auto",
      top: "auto",
      transform: "none",
      opacity: 1,
      pointerEvents: "auto",
    },
    "&[data-menu]:hover .time, &[data-menu]:focus-within .time, &:has(.menu[aria-expanded='true']) .time":
      { display: "none" },
    "@media (hover: none)": {
      "& .menu": {
        position: "relative",
        right: "auto",
        top: "auto",
        transform: "none",
        opacity: 1,
        pointerEvents: "auto",
      },
      "&[data-menu] .time": { display: "none" },
    },
  };
});

/**
 * One past WizPilot conversation in the chat history (Figma WizChatHistoryItem): icon, title and
 * time. Hover or focus swaps the time for a ⋮ menu (Rename, Delete); `active` marks the open
 * chat. Put the rows in `<nav aria-label="Chat history"><ul>…</ul></nav>`, newest first.
 */
export const WizChatHistoryItem = forwardRef<HTMLLIElement, WizChatHistoryItemProps>(
  function WizChatHistoryItem(
    {
      title,
      time,
      dateTime,
      active = false,
      href,
      onClick,
      onRename,
      onDelete,
      menuLabel,
      ...rest
    },
    ref,
  ) {
    const menuId = useId();
    const menuRef = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const hasMenu = Boolean(onRename || onDelete);
    const current = active ? (href ? "page" : "true") : undefined;
    const pick = (action?: () => void) => {
      setOpen(false);
      action?.();
    };

    return (
      <Root
        ref={ref}
        data-active={active || undefined}
        data-menu={hasMenu || undefined}
        {...rest}
      >
        <span className="icon" aria-hidden>
          <MessageCircleIcon size={20} />
        </span>
        {href ? (
          <a className="action" href={href} aria-current={current} onClick={onClick}>
            {title}
          </a>
        ) : (
          <button type="button" className="action" aria-current={current} onClick={onClick}>
            {title}
          </button>
        )}
        <time className="time" dateTime={dateTime}>
          {time}
        </time>
        {hasMenu ? (
          <>
            <WizButton
              ref={menuRef}
              className="menu"
              variant="primary"
              surface="inverse"
              size="sm"
              iconOnly
              iconLeft={DotsVerticalIcon}
              aria-label={menuLabel ?? `More actions for ${title}`}
              aria-haspopup="menu"
              aria-expanded={open}
              aria-controls={open ? menuId : undefined}
              onClick={() => setOpen((o) => !o)}
            />
            <WizDropdownMenu
              id={menuId}
              label={menuLabel ?? `More actions for ${title}`}
              open={open}
              anchorEl={menuRef.current}
              placement="bottom-end"
              onClose={() => setOpen(false)}
            >
              {onRename ? (
                <WizMenuItem icon={PencilIcon} onClick={() => pick(onRename)}>
                  Rename
                </WizMenuItem>
              ) : null}
              {onDelete ? (
                <WizMenuItem icon={TrashIcon} tone="destructive" onClick={() => pick(onDelete)}>
                  Delete
                </WizMenuItem>
              ) : null}
            </WizDropdownMenu>
          </>
        ) : null}
      </Root>
    );
  },
);
