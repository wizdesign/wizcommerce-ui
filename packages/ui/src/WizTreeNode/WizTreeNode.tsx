"use client";

import { forwardRef, type KeyboardEvent } from "react";
import { styled } from "@mui/material/styles";
import { color as c, corner, focusRing, omitProps, space, textStyle } from "../theme";
import { MinusIcon } from "../icons/generated/MinusIcon";
import { PlusIcon } from "../icons/generated/PlusIcon";
import { WizCheckbox } from "../WizCheckbox";
import type { WizTreeNodeProps } from "./WizTreeNode.types";

const Row = styled("div", { shouldForwardProp: omitProps("depth", "off") })<{
  depth: number;
  off: boolean;
}>(({ theme, depth, off }) => ({
  ...focusRing(theme, { radius: "md" }),
  ...textStyle(theme, "Text/SM/Regular"),
  display: "flex",
  alignItems: "center",
  gap: space(theme, "desktop", "component/xs"),
  width: "100%",
  boxSizing: "border-box",
  padding: `0 ${space(theme, "desktop", "component/sm")} 0 ${depth * 16}px`,
  borderRadius: corner(theme, "sm"),
  color: c(theme, off ? "text/disabled" : "text/primary"),
  cursor: off ? "default" : "pointer",
  ...(off
    ? {}
    : { "@media (hover: hover)": { "&:hover": { background: c(theme, "background/hover") } } }),
  "& .toggle": {
    flexShrink: 0,
    width: 24,
    height: 24,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  "& .circle": {
    width: 14,
    height: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: corner(theme, "full"),
    boxShadow: `inset 0 0 0 1.5px ${c(theme, off ? "icon/disabled" : "icon/secondary")}`,
    color: c(theme, off ? "icon/disabled" : "icon/secondary"),
  },
  // The checkbox never takes focus in a tree (the row does), so it never shows its own ring.
  "& .check": { display: "flex" },
  "&& .check .halo": { boxShadow: "none" },
  "& .label": {
    flex: "1 1 0",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  "& .count": { flexShrink: 0, color: c(theme, off ? "text/disabled" : "text/secondary") },
}));

/**
 * One row of a category tree: role="treeitem" with aria-level, aria-expanded and
 * aria-checked. Right opens and Left closes the row; Space toggles the check. Moving between rows
 * (Up / Down) belongs to the tree that holds the rows.
 */
export const WizTreeNode = forwardRef<HTMLDivElement, WizTreeNodeProps>(function WizTreeNode(
  {
    label,
    count,
    showCount = true,
    depth = 0,
    hasChildren = false,
    expanded = false,
    onToggle,
    checked = false,
    onCheckedChange,
    disabled = false,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const d = Math.min(2, Math.max(0, depth)) as 0 | 1 | 2;
  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (disabled || e.defaultPrevented) return;
    if (e.key === " ") {
      e.preventDefault();
      onCheckedChange?.(checked !== true);
    } else if (hasChildren && e.key === "ArrowRight" && !expanded) {
      e.preventDefault();
      onToggle?.(true);
    } else if (hasChildren && e.key === "ArrowLeft" && expanded) {
      e.preventDefault();
      onToggle?.(false);
    }
  };
  return (
    <Row
      ref={ref}
      role="treeitem"
      aria-level={d + 1}
      aria-expanded={hasChildren ? expanded : undefined}
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? undefined : 0}
      depth={d}
      off={disabled}
      onKeyDown={keys}
      {...rest}
    >
      <span
        className="toggle"
        aria-hidden
        onClick={hasChildren && !disabled ? () => onToggle?.(!expanded) : undefined}
      >
        {hasChildren ? (
          <span className="circle">
            {/* Figma: the plus fills the 14 px circle; the minus is a 12 px line across it. */}
            {expanded ? (
              <MinusIcon size={(24 * 12) / 14} style={{ flexShrink: 0 }} />
            ) : (
              <PlusIcon size={14} />
            )}
          </span>
        ) : null}
      </span>
      <span className="check" aria-hidden>
        <WizCheckbox
          tabIndex={-1}
          checked={checked === true}
          indeterminate={checked === "mixed"}
          disabled={disabled}
          onCheckedChange={(v) => onCheckedChange?.(v)}
        />
      </span>
      <span className="label">{label}</span>
      {showCount && count ? <span className="count">{count}</span> : null}
    </Row>
  );
});
