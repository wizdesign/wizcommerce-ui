"use client";

import { forwardRef, useId, useState } from "react";
import { styled } from "@mui/material/styles";
import { FilterIcon } from "@wizdesign/icons/FilterIcon";
import { color as c, wizSpace } from "../theme";
import { WizDropdownMenu } from "../WizDropdownMenu";
import type { WizFilterDropdownOpenReason } from "../WizFilterDropdown";
import { WizNavIconButton } from "../WizNavIconButton";
import { WizSearchBar } from "../WizSearchBar";
import type { WizSearchFilterProps } from "./WizSearchFilter.types";

const Root = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: wizSpace(1),
  minWidth: 0,
  // The bar fills; the button keeps 32 px.
  "& > .bar": { flex: "1 1 auto", minWidth: 0 },
  "& > .action": { position: "relative", display: "inline-flex", flexShrink: 0 },
  // Figma draws a md WizNavIconButton scaled to 32 px, its icon in icon/secondary.
  "& > .action > button": { width: 32, height: 32 },
  "& > .action > button:not(:disabled)": { color: c(theme, "icon/secondary") },
  "& > .action > button > svg": { width: 20, height: 20 },
  // Figma `Filters applied`: an 8 px icon/brand dot with a 1.5 px surface ring, top right.
  "& .applied": {
    position: "absolute",
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: c(theme, "icon/brand"),
    boxShadow: `0 0 0 1.5px ${c(theme, "background/surface")}`,
    pointerEvents: "none",
  },
}));

/**
 * Figma `WizSearchFilter`: the table toolbar's search and filter pair, a WizSearchBar (sm) and a
 * 32 px filter button that opens the column-filter menu. The bar is the search landmark and comes
 * first in the Tab order; the button is second, and the menu returns focus to it.
 */
export const WizSearchFilter = forwardRef<HTMLDivElement, WizSearchFilterProps>(
  function WizSearchFilter(
    {
      value,
      defaultValue,
      onValueChange,
      onSearch,
      placeholder = "Search",
      searchProps,
      filtersApplied = 0,
      filterIcon = FilterIcon,
      filterLabel = "Filter columns",
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      children,
      menuProps,
      filterButtonProps,
      ...rest
    },
    ref,
  ) {
    const [ownOpen, setOwnOpen] = useState(defaultOpen);
    const open = openProp ?? ownOpen;
    const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
    const menuId = useId();
    const hasRows = children != null;
    const applied = filtersApplied > 0;

    const setOpen = (next: boolean, reason: WizFilterDropdownOpenReason) => {
      if (openProp === undefined) setOwnOpen(next);
      onOpenChange?.(next, reason);
    };
    const close = () => setOpen(false, "close");

    return (
      <Root ref={ref} {...rest}>
        <WizSearchBar
          className="bar"
          size="sm"
          value={value}
          defaultValue={defaultValue}
          onValueChange={onValueChange}
          onSearch={onSearch}
          placeholder={placeholder}
          {...searchProps}
        />
        <span className="action">
          <WizNavIconButton
            ref={setAnchor}
            icon={filterIcon}
            aria-label={applied ? `Filters, ${filtersApplied} applied` : filterLabel}
            aria-haspopup={
              hasRows ? (menuProps?.search || menuProps?.footer ? "dialog" : "menu") : undefined
            }
            aria-expanded={hasRows ? open : undefined}
            aria-controls={open && hasRows ? (menuProps?.id ?? menuId) : undefined}
            {...filterButtonProps}
            onClick={(e) => {
              filterButtonProps?.onClick?.(e);
              if (!e.defaultPrevented && hasRows) setOpen(!open, "trigger");
            }}
          />
          {applied ? <i className="applied" aria-hidden /> : null}
        </span>
        {hasRows ? (
          <WizDropdownMenu
            id={menuId}
            label={filterLabel}
            // The button ends the toolbar, so the menu lines up with its right edge.
            placement="bottom-end"
            {...menuProps}
            open={open}
            anchorEl={anchor}
            onClose={(reason) => setOpen(false, reason)}
          >
            {typeof children === "function" ? children(close) : children}
          </WizDropdownMenu>
        ) : null}
      </Root>
    );
  },
);
