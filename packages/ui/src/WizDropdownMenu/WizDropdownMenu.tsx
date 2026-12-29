"use client";

import { forwardRef, useEffect, useId, useRef } from "react";
import type { FocusEvent, KeyboardEvent } from "react";
import ClickAwayListener from "@mui/material/ClickAwayListener";
import MenuList from "@mui/material/MenuList";
import Popper from "@mui/material/Popper";
import { styled, useTheme } from "@mui/material/styles";
import type { CSSObject } from "@mui/material/styles";
import {
  color as c,
  corner,
  insideStroke,
  omitProps,
  shadow,
  space,
  textStyle,
  spaceValue,
} from "../theme";
import type { WizDropdownMenuLayout, WizDropdownMenuProps } from "./WizDropdownMenu.types";

/** The CSS variable the popup sets to the room left between the trigger and the window's edge. */
const ROOM = "--wiz-dropdown-room";
/** Space kept between the panel and the window's edge. */
const EDGE = 8;
/** However little room there is, the panel shows at least this much (Popper flips it first). */
const MIN_ROOM = 120;

const LAYOUTS = ["list", "spaced", "inset"] as const;
const ITEM = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]';

const cssLength = (v: number | string) => (typeof v === "number" ? `${v}px` : v);

const Panel = styled("div", {
  shouldForwardProp: omitProps("layout", "panelWidth", "panelMaxHeight", "filter"),
})<{
  layout: WizDropdownMenuLayout;
  panelWidth?: number | string;
  panelMaxHeight?: number | string;
  /** The Filter kind (a search or a footer): Figma draws it with radius/xs. */
  filter: boolean;
}>(({ theme, layout, panelWidth, panelMaxHeight, filter }) => {
  const stroke = insideStroke(theme, "border/default");
  return {
    // Figma: palette/background/surface, a 1 px border/default inside stroke, shape/radius/sm
    // (radius/xs for Filter) and the elevation/2 effect style.
    ...stroke,
    // The stroke sits above the rows, so a hovered row's fill doesn't cover it.
    "&::after": { ...(stroke["&::after"] as CSSObject), zIndex: 1 },
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
    width: panelWidth ?? "max-content",
    maxWidth: "100vw",
    // The popup sets ROOM to the space the window has left; outside a popup there is no limit.
    maxHeight: panelMaxHeight
      ? `min(${cssLength(panelMaxHeight)}, var(${ROOM}, ${cssLength(panelMaxHeight)}))`
      : `var(${ROOM}, none)`,
    padding:
      layout === "inset"
        ? space(theme, "desktop", "component/sm")
        : `${space(theme, "desktop", "component/sm")} 0`,
    background: c(theme, "background/surface"),
    borderRadius: corner(theme, filter ? "xs" : "sm"),
    boxShadow: shadow(theme, "2"),
    overflow: "hidden",
    "& .header, & .search, & .divider, & .footer": { flexShrink: 0 },
    "& .header": {
      ...textStyle(theme, "Text/XS/Medium"),
      margin: 0,
      padding: space(theme, "desktop", "component/sm"),
      color: c(theme, "text/secondary"),
    },
    "& .search": {
      padding: `${space(theme, "desktop", "component/xs")} ${space(theme, "desktop", "component/lg")} ${space(theme, "desktop", "component/md")}`,
    },
    "& .divider": {
      flexShrink: 0,
      height: 1,
      border: 0,
      margin: 0,
      background: c(theme, "border/default"),
    },
    // Only the rows scroll; the header, search and footer stay put.
    "& .list": {
      display: "flex",
      flexDirection: "column",
      flex: "1 1 auto",
      minHeight: 0,
      overflowY: "auto",
      gap: layout === "spaced" ? space(theme, "desktop", "component/xs") : 0,
      padding: 0,
      outline: "none",
    },
    // Export only: rows sit inside the panel's 8 px padding with 8 px padding and md corners,
    // with 12 px labels. The bare tile is WizMenuItem's own tileBackground={false}.
    ...(layout === "inset" && {
      "& .list > .MuiMenuItem-root": {
        padding: space(theme, "desktop", "component/sm"),
        borderRadius: corner(theme, "md"),
      },
      "& .list .content": { gap: space(theme, "desktop", "component/sm") },
      "& .list .text": { gap: 0 },
      "& .list .label": textStyle(theme, "Text/XS/Medium"),
    }),
    "& .footer": {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: space(theme, "desktop", "component/md"),
      padding: `${space(theme, "desktop", "component/md")} ${space(theme, "desktop", "component/lg")} ${space(theme, "desktop", "component/sm")}`,
    },
  };
});

interface PanelProps extends Omit<
  WizDropdownMenuProps,
  | "open"
  | "anchorEl"
  | "onClose"
  | "placement"
  | "offset"
  | "disablePortal"
  | "label"
  | "header"
> {
  label?: string;
  header?: string;
  /** Move focus into the menu when it mounts: the search field if there is one, else a row. */
  autoFocus?: boolean;
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
  onBlur?: (event: FocusEvent<HTMLDivElement>) => void;
}

/**
 * The menu panel without the popup. Used by WizDropdownMenu and by the Figma variant stories;
 * not exported from the package.
 */
export const DropdownPanel = forwardRef<HTMLDivElement, PanelProps>(function DropdownPanel(
  {
    children,
    label,
    header,
    search,
    footer,
    layout: layoutProp = "list",
    width,
    maxHeight,
    id,
    className,
    autoFocus = false,
    onKeyDown,
    onBlur,
  },
  ref,
) {
  const layout = (LAYOUTS as readonly string[]).includes(layoutProp) ? layoutProp : "list";
  const headerId = useId();
  const searchRef = useRef<HTMLDivElement>(null);
  // A menu holds only menu items. With a search field or footer actions the popup is a small
  // dialog with the menu of rows inside it, and the trigger says aria-haspopup="dialog".
  const dialog = Boolean(search || footer);
  const name = header ? { "aria-labelledby": headerId } : { "aria-label": label };

  // With a search field, focus goes there first, once when the menu opens (MenuList's own
  // autoFocusItem handles the rest). Not on later renders: `search` is a new element each time.
  const hasSearch = Boolean(search);
  useEffect(() => {
    if (autoFocus && hasSearch) searchRef.current?.querySelector("input")?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on open only
  }, []);

  return (
    <Panel
      ref={ref}
      layout={layout}
      panelWidth={width}
      panelMaxHeight={maxHeight}
      filter={dialog}
      className={className}
      {...(dialog && { role: "dialog", id, ...name })}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
    >
      {header ? (
        <p className="header" id={headerId}>
          {header}
        </p>
      ) : null}
      {search ? (
        <>
          <div
            ref={searchRef}
            className="search"
            onKeyDown={(e) => {
              if (e.key !== "ArrowDown") return;
              const list = e.currentTarget.parentElement?.querySelector(".list");
              const first = list?.querySelector<HTMLElement>(ITEM);
              if (first) {
                e.preventDefault();
                first.focus();
              }
            }}
          >
            {search}
          </div>
          <hr className="divider" />
        </>
      ) : null}
      <MenuList
        id={dialog ? undefined : id}
        className="list"
        {...name}
        onKeyDownCapture={(e) => {
          // ArrowUp from the first row goes back to the search field instead of wrapping round.
          if (e.key !== "ArrowUp" || !search) return;
          const first = e.currentTarget.querySelector<HTMLElement>(ITEM);
          const input = searchRef.current?.querySelector("input");
          if (first && input && e.target === first) {
            e.preventDefault();
            e.stopPropagation();
            input.focus();
          }
        }}
        autoFocusItem={autoFocus && !search}
        variant="selectedMenu"
        disabledItemsFocusable
      >
        {children}
      </MenuList>
      {footer ? (
        <>
          <hr className="divider" />
          <div className="footer">{footer}</div>
        </>
      ) : null}
    </Panel>
  );
});

/**
 * A Popper modifier that tells the panel how much room the window has on the side it opened to
 * (after Popper has flipped it), through the ROOM CSS variable.
 */
const roomModifier = (gap: number) => ({
  name: "wizRoom",
  enabled: true,
  phase: "beforeWrite" as const,
  requires: ["computeStyles"],
  fn: ({
    state,
  }: {
    state: { placement: string; elements: { reference: unknown; popper: HTMLElement } };
  }) => {
    const reference = state.elements.reference as Element;
    if (typeof reference.getBoundingClientRect !== "function") return;
    const rect = reference.getBoundingClientRect();
    const room = state.placement.startsWith("top")
      ? rect.top - gap - EDGE
      : window.innerHeight - rect.bottom - gap - EDGE;
    state.elements.popper.style.setProperty(ROOM, `${Math.max(Math.floor(room), MIN_ROOM)}px`);
  },
});

/**
 * Figma `WizDropdownMenu`: the panel that opens from a button or field, holding WizMenuItems.
 * Built on MUI's `Popper`, `ClickAwayListener` and `MenuList` (ADR 0001, rule 2): arrow keys move
 * between rows, typing jumps to a row, Escape and Tab close and return focus to the trigger, and a
 * click outside closes. The Figma Date range and Custom range types are not built yet.
 *
 * With a `search` or `footer` the popup is a small dialog (role="dialog", named like the menu)
 * holding the menu of rows; otherwise it is the menu itself. The panel never grows past the
 * window: the rows scroll while the header, search and footer stay put.
 *
 * Controlled: keep `open` in state; on the trigger set `aria-haspopup` ("dialog" when there's a
 * search or footer, else "menu"), `aria-expanded` and `aria-controls`; close from `onClose` (and
 * from a row's `onClick` when picking a row should close the menu).
 */
export const WizDropdownMenu = forwardRef<HTMLDivElement, WizDropdownMenuProps>(
  function WizDropdownMenu(
    {
      open,
      anchorEl,
      onClose,
      placement = "bottom-start",
      offset: offsetProp,
      disablePortal = false,
      ...panel
    },
    ref,
  ) {
    const theme = useTheme();
    // Default gap: component/xs (4 px on desktop), the token Figma binds.
    const offset = offsetProp ?? spaceValue(theme, "desktop", "component/xs");
    const close = (reason: "escapeKeyDown" | "tabKeyDown" | "focusOut") => {
      onClose(reason);
      anchorEl?.focus();
    };
    // A row that closes the menu when picked unmounts with it, dropping focus to <body>. Put
    // it back on the trigger then (not when a click outside moved it somewhere else).
    const wasOpen = useRef(open);
    useEffect(() => {
      if (wasOpen.current && !open) {
        const active = document.activeElement;
        if (!active || active === document.body) anchorEl?.focus();
      }
      wasOpen.current = open;
    }, [open, anchorEl]);
    return (
      <Popper
        open={open && Boolean(anchorEl)}
        anchorEl={anchorEl}
        placement={placement}
        disablePortal={disablePortal}
        modifiers={[{ name: "offset", options: { offset: [0, offset] } }, roomModifier(offset)]}
        // Popper defaults its wrapper to role="tooltip"; the menu or dialog inside is the popup.
        role="presentation"
        sx={{ zIndex: (theme) => theme.zIndex.modal }}
      >
        <ClickAwayListener
          onClickAway={(e) => {
            // A click on the trigger is the trigger's to handle (it toggles the menu).
            if (anchorEl?.contains(e.target as Node)) return;
            onClose("clickAway");
          }}
        >
          <DropdownPanel
            ref={ref}
            {...panel}
            autoFocus
            onKeyDown={(e) => {
              if (e.defaultPrevented) return; // e.g. WizSearchBar's Escape clearing its text
              if (e.key === "Escape") {
                e.preventDefault();
                close("escapeKeyDown");
              } else if (
                e.key === "Tab" &&
                !panel.footer &&
                (e.target as Element).matches(ITEM)
              ) {
                // Tab from a row leaves the menu; with a footer it moves on to the footer's actions.
                e.preventDefault();
                close("tabKeyDown");
              }
            }}
            onBlur={(e) => {
              // Tabbing past the search or footer moves focus out: close as for Tab.
              const to = e.relatedTarget as Node | null;
              if (to && !e.currentTarget.contains(to) && !anchorEl?.contains(to))
                onClose("focusOut");
            }}
          />
        </ClickAwayListener>
      </Popper>
    );
  },
);
