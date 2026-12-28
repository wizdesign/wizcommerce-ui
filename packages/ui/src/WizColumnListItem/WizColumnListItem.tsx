"use client";

import { forwardRef, useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { styled } from "@mui/material/styles";
import { GripVerticalIcon } from "@wizdesign/icons/GripVerticalIcon";
import { LockIcon } from "@wizdesign/icons/LockIcon";
import { PinIcon } from "@wizdesign/icons/PinIcon";
import { color as c, focusRing, shadow, space, textStyle } from "../theme";
import { WizCheckbox } from "../WizCheckbox";
import type { WizColumnListItemProps } from "./WizColumnListItem.types";

const hidden = {
  position: "absolute",
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

const Root = styled("li")(({ theme }) => {
  const ring = focusRing(theme, { radius: "xs" });
  return {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/lg"),
    boxSizing: "border-box",
    minHeight: 60,
    margin: 0,
    padding: `${space(theme, "desktop", "component/lg")} ${space(theme, "desktop", "layout/md")} ${space(theme, "desktop", "component/lg")} ${space(theme, "desktop", "layout/sm")}`,
    listStyle: "none",
    minWidth: 0,
    background: "transparent",

    // Hover fill, pointer only.
    "@media (hover: hover)": { "&:hover": { background: c(theme, "background/hover") } },
    // Dragging: lifted off the list.
    "&[data-dragging]": {
      background: c(theme, "background/surface"),
      boxShadow: shadow(theme, "2"),
      zIndex: 2,
    },
    "&[data-dragging]:hover": { background: c(theme, "background/surface") },

    // The row is the checkbox: its focus ring goes round the whole row, 4 px outside.
    "&:has(.check input:focus-visible)::before": ring["&:focus-visible::before"],
    "& .check input:focus-visible ~ .halo": { boxShadow: "none" },

    "& .handle": {
      ...ring,
      flex: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: 24,
      height: 24,
      padding: 0,
      margin: 0,
      border: 0,
      background: "none",
      color: c(theme, "icon/secondary"),
      cursor: "grab",
      zIndex: 1,
    },
    "&[data-dragging] .handle, & .handle[aria-pressed='true']": {
      color: c(theme, "icon/primary"),
      cursor: "grabbing",
    },
    // Locked rows keep the handle's space so names line up, but show nothing there.
    "& .handleSpace": { flex: "none", width: 24, height: 24 },

    "& .check": { flex: "none", display: "flex" },
    "& .name": {
      ...textStyle(theme, "Text/MD/Regular"),
      color: c(theme, "text/primary"),
      flex: 1,
      minWidth: 0,
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
      cursor: "pointer",
      // A click anywhere on the row toggles the checkbox.
      "&::after": { content: '""', position: "absolute", inset: 0 },
    },
    "&[data-locked] .name": { cursor: "default" },
    "& .lock": { flex: "none", display: "flex", color: c(theme, "icon/secondary") },

    "& .pinSlot": { flex: "none", display: "flex", width: 24, height: 24 },
    "& .pin": {
      ...ring,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: 24,
      height: 24,
      padding: 0,
      margin: 0,
      border: 0,
      background: "none",
      color: c(theme, "icon/secondary"),
      cursor: "pointer",
      zIndex: 1,
      // Unpinned, the pin waits invisibly (still reachable by Tab) until hover or focus.
      opacity: 0,
    },
    "& .pin[aria-pressed='true'], & .pin[data-on]": {
      color: c(theme, "icon/primary"),
      opacity: 1,
    },
    "&:not([data-locked]):hover .pin, &:not([data-locked]):focus-within .pin": { opacity: 1 },
    "@media (hover: none)": { "& .pin": { opacity: 1 } },

    "& .status": hidden,
  };
});

/**
 * One row in a table's column picker (Figma WizColumnListItem): drag handle, checkbox, column
 * name and pin. The row is the checkbox; the handle reorders with a pointer or with Space and the
 * arrow keys; the pin keeps the column at the left. Put the rows in a `<ul>` named for the table,
 * e.g. "Columns in the orders table".
 */
export const WizColumnListItem = forwardRef<HTMLLIElement, WizColumnListItemProps>(
  function WizColumnListItem(
    {
      name,
      checked = false,
      onCheckedChange,
      locked = false,
      pinned = false,
      onPinnedChange,
      dragging = false,
      position,
      count,
      onMove,
      onMoveCancel,
      handleProps,
      ...rest
    },
    ref,
  ) {
    const id = useId();
    const handleRef = useRef<HTMLButtonElement>(null);
    const [grabbed, setGrabbed] = useState(false);
    const [status, setStatus] = useState("");
    const lastPosition = useRef(position);

    // While picked up, the row moves in the list: keep focus on its handle and say where it is.
    useEffect(() => {
      if (grabbed && position !== undefined && position !== lastPosition.current) {
        handleRef.current?.focus();
        setStatus(
          count ? `${name}, moved to position ${position} of ${count}` : `${name}, moved`,
        );
      }
      lastPosition.current = position;
    }, [grabbed, position, count, name]);

    const onHandleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
      handleProps?.onKeyDown?.(e);
      if (!onMove || e.defaultPrevented) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setGrabbed((g) => !g);
        setStatus(
          grabbed ? `${name}, dropped` : `${name}, picked up. Use the arrow keys to move it.`,
        );
      } else if (grabbed && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        onMove(e.key === "ArrowUp" ? -1 : 1);
      } else if (grabbed && e.key === "Escape") {
        e.preventDefault();
        setGrabbed(false);
        onMoveCancel?.();
        setStatus(`${name}, move cancelled`);
      }
    };

    return (
      <Root
        ref={ref}
        data-locked={locked || undefined}
        data-dragging={dragging || grabbed || undefined}
        {...rest}
      >
        {locked ? (
          <span className="handleSpace" aria-hidden />
        ) : (
          <button
            type="button"
            aria-label={`Reorder ${name}`}
            aria-pressed={onMove ? grabbed : undefined}
            {...handleProps}
            ref={handleRef}
            className="handle"
            onKeyDown={onHandleKeyDown}
            onBlur={(e) => {
              handleProps?.onBlur?.(e);
              setGrabbed(false);
            }}
          >
            <GripVerticalIcon size={24} />
          </button>
        )}
        <span className="check">
          <WizCheckbox
            id={id}
            checked={locked || checked}
            disabled={locked}
            aria-describedby={locked ? `${id}-locked` : undefined}
            onCheckedChange={(next) => onCheckedChange?.(next)}
            readOnly={!onCheckedChange}
          />
        </span>
        <label className="name" htmlFor={id}>
          {name}
        </label>
        {locked ? (
          <>
            <span className="lock" aria-hidden>
              <LockIcon size={20} />
            </span>
            <span id={`${id}-locked`} className="status">
              always shown
            </span>
          </>
        ) : null}
        <span className="pinSlot">
          {onPinnedChange ? (
            <button
              type="button"
              className="pin"
              aria-label={`Pin ${name}`}
              aria-pressed={pinned}
              onClick={() => onPinnedChange(!pinned)}
            >
              <PinIcon size={24} />
            </button>
          ) : pinned ? (
            <span className="pin" data-on role="img" aria-label={`${name}, pinned`}>
              <PinIcon size={24} />
            </span>
          ) : null}
        </span>
        <span className="status" role="status">
          {status}
        </span>
      </Root>
    );
  },
);
