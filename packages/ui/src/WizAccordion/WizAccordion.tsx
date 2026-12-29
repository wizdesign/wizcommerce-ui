"use client";

import { forwardRef, useId, useState } from "react";
import { styled } from "@mui/material/styles";
import { ChevronDownIcon } from "@wizdesign/icons/ChevronDownIcon";
import { PencilIcon } from "@wizdesign/icons/PencilIcon";
import {
  color as c,
  corner,
  ease,
  focusRing,
  omitProps,
  space,
  textStyle,
  useDensity,
} from "../theme";
import { WizDivider } from "../WizDivider";
import type { WizAccordionProps } from "./WizAccordion.types";

const LEVELS: unknown[] = [2, 3, 4, 5, 6];

const Root = styled("div", { shouldForwardProp: omitProps("open") })<{ open: boolean }>(
  ({ theme, open }) => ({
    display: "flex",
    flexDirection: "column",
    width: "100%",
    boxSizing: "border-box",
    padding: `${space(theme, "desktop", "component/sm")} 0`,
    // Figma: 12 between title bar, content and divider when Expanded; 8 to the divider when Collapsed.
    gap: open
      ? space(theme, "desktop", "component/md")
      : space(theme, "desktop", "component/sm"),
    "& .content[hidden]": { display: "none" },
  }),
);

// The title bar. Its toggle button stretches over the whole bar (::after), so a click anywhere
// on it toggles; the search and action sit above that layer. The bar is also what the focus
// ring and hover fill outline.
const Bar = styled("div", { shouldForwardProp: omitProps("hoverable") })<{
  hoverable: boolean;
}>(({ theme, hoverable }) => ({
  position: "relative",
  display: "flex",
  alignItems: "center",
  gap: space(theme, "desktop", "component/sm"),
  minWidth: 0,
  borderRadius: corner(theme, "xs"),
  transition: ease(theme, "background-color"),
  ...(hoverable
    ? { "@media (hover: hover)": { "&:hover": { background: c(theme, "background/hover") } } }
    : {}),
  "& .heading": {
    display: "flex",
    minWidth: 0,
    margin: 0,
    font: "inherit",
  },
  "& .toggle": {
    ...focusRing(theme, { radius: "sm" }),
    // The ring and the click layer are drawn against the bar, not the button.
    position: "static",
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/sm"),
    minWidth: 0,
    padding: 0,
    border: 0,
    background: "none",
    color: c(theme, "text/primary"),
    textAlign: "start",
    cursor: "pointer",
    "&::after": { content: '""', position: "absolute", inset: 0 },
  },
  "& .title": {
    ...textStyle(theme, "Text/SM/Semibold"),
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  "& .badge": { display: "flex", flexShrink: 0 },
  "& .search": {
    position: "relative",
    zIndex: 1,
    flex: "1 1 0",
    minWidth: 0,
    display: "flex",
  },
  "& .spacer": { flex: "1 1 0" },
  "& .actions": {
    display: "flex",
    alignItems: "center",
    gap: space(theme, "desktop", "component/sm"),
    flexShrink: 0,
    marginInlineStart: "auto",
  },
  "& .action": {
    ...focusRing(theme),
    zIndex: 1,
    display: "flex",
    width: 20,
    height: 20,
    padding: 0,
    border: 0,
    background: "none",
    color: c(theme, "icon/primary"),
    cursor: "pointer",
    // A 24 × 24 hit area around the 20 px icon (WCAG 2.5.8): it sits on the bar's click layer,
    // so the spacing exception doesn't apply. ::before is the focus ring.
    "&::after": { content: '""', position: "absolute", inset: -2 },
  },
  "& .chevron": {
    display: "flex",
    color: c(theme, "icon/primary"),
    transition: ease(theme, "transform"),
  },
  "& .chevron.up": { transform: "rotate(180deg)" },
}));

// Mobile: the title row, then the search under it.
const Stack = styled("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: space(theme, "desktop", "component/sm"),
  "& .search": { display: "flex" },
}));

/**
 * Figma `WizAccordion`: a collapsible section. The title bar (title, optional badge, search and
 * action button, chevron) toggles the Content below; a divider closes the section.
 *
 * Built as a disclosure: the title is a heading holding a button with aria-expanded and
 * aria-controls; the content is a region named by the title. Collapsed content is hidden, so it
 * leaves the tab order and the accessibility tree.
 */
export const WizAccordion = forwardRef<HTMLDivElement, WizAccordionProps>(function WizAccordion(
  {
    title,
    badge,
    search,
    action,
    children,
    expanded,
    defaultExpanded = true,
    onExpandedChange,
    device,
    headingLevel = 3,
    divider = true,
    ...rest
  },
  ref,
) {
  const [own, setOwn] = useState(defaultExpanded);
  const open = expanded ?? own;
  const mobile = useDensity(device) === "mobile";
  const id = useId();
  const toggle = () => {
    if (expanded === undefined) setOwn(!open);
    onExpandedChange?.(!open);
  };
  const Heading = `h${LEVELS.includes(headingLevel) ? headingLevel : 3}` as const;
  const ActionIcon = action?.icon ?? PencilIcon;
  const showSearch = open && search != null;

  const bar = (
    <Bar hoverable={!mobile}>
      <Heading className="heading">
        <button
          type="button"
          id={`${id}-toggle`}
          className="toggle"
          aria-expanded={open}
          aria-controls={`${id}-content`}
          onClick={toggle}
        >
          <span className="title">{title}</span>
          {badge != null ? <span className="badge">{badge}</span> : null}
        </button>
      </Heading>
      {showSearch && !mobile ? <div className="search">{search}</div> : null}
      <span className="actions">
        {action ? (
          <button
            type="button"
            className="action"
            aria-label={action.label}
            onClick={action.onClick}
          >
            <ActionIcon size={20} />
          </button>
        ) : null}
        <span className={open ? "chevron up" : "chevron"} aria-hidden>
          <ChevronDownIcon size={20} />
        </span>
      </span>
    </Bar>
  );

  return (
    <Root ref={ref} open={open} {...rest}>
      {showSearch && mobile ? (
        <Stack>
          {bar}
          <div className="search">{search}</div>
        </Stack>
      ) : (
        bar
      )}
      <div
        id={`${id}-content`}
        className="content"
        role="region"
        aria-labelledby={`${id}-toggle`}
        hidden={!open}
      >
        {children}
      </div>
      {divider ? <WizDivider /> : null}
    </Root>
  );
});
