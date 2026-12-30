"use client";

import { forwardRef, useEffect, useId, useRef } from "react";
import type { KeyboardEvent } from "react";
import Popper from "@mui/material/Popper";
import { styled } from "@mui/material/styles";
import {
  color as c,
  corner,
  omitProps,
  shadow,
  space,
  textStyle,
  visuallyHidden,
} from "../theme";
import { WizButton } from "../WizButton";
import type { WizCoachmarkProps } from "./WizCoachmark.types";

/** Gap between the coachmark and what it explains (Figma doc: 8 px, no arrow). */
const OFFSET = 8;

// Measured from the Figma set (56416:225269): a background/bold card, radius xl (16), padding
// 16, gap 8 (12 on Source label); Tip 359 wide, Source label 226, text wraps.
const Card = styled("div", { shouldForwardProp: omitProps("source") })<{ source: boolean }>(
  ({ theme, source }) => ({
    boxSizing: "border-box",
    width: source ? 226 : 359,
    maxWidth: "100%",
    display: "flex",
    flexDirection: "column",
    gap: space(theme, "desktop", source ? "component/md" : "component/sm"),
    padding: space(theme, "desktop", "component/lg"),
    borderRadius: corner(theme, "xl"),
    background: c(theme, "background/bold"),
    boxShadow: shadow(theme, "4"),
    overflowWrap: "anywhere",
    "& .title": {
      ...textStyle(theme, "Text/MD/Medium"),
      color: c(theme, "text/inverse"),
      margin: 0,
    },
    // Figma labels these "Text/SM/Regular", but that style (key 67bd2bc6…) isn't the file's
    // Text/SM/Regular (14/20): it's 12/18, which is Text/XS/Regular.
    "& .body, & .meta, & .source": {
      ...textStyle(theme, "Text/XS/Regular"),
      color: c(theme, "text/disabled"),
      margin: 0,
    },
    "& .row": {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: space(theme, "desktop", "component/lg"),
    },
    "& .actions": {
      display: "flex",
      alignItems: "center",
      gap: space(theme, "desktop", "component/lg"),
      marginLeft: "auto",
    },
    "& .sr": visuallyHidden,
  }),
);

/**
 * A dark WizPilot card that teaches one thing at the moment it matters.
 *
 * - **tip**: a non-modal `role="dialog"` named by its title. It doesn't trap focus. With
 *   `anchorEl` it moves focus to Got it when it opens and back to the anchor when it closes;
 *   Escape works like Dismiss.
 * - **source**: plain text; with `anchorEl` the anchor gets `aria-describedby` pointing at it.
 *
 * Show one at a time, 8 px from what it explains and never over it. For hover hints on icons use
 * WizTooltip; for errors and confirmations, WizToast.
 */
export const WizCoachmark = forwardRef<HTMLDivElement, WizCoachmarkProps>(function WizCoachmark(
  {
    type = "tip",
    title,
    body,
    step,
    steps,
    onNext,
    onDismiss,
    nextLabel = "Got it",
    dismissLabel = "Dismiss",
    source,
    anchorEl,
    open = true,
    placement = "bottom",
    disablePortal = false,
    id,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const isSource = type === "source";
  const autoId = useId();
  const cardId = id ?? `wiz-coachmark-${autoId}`;
  const titleId = `${cardId}-title`;
  const floating = anchorEl !== undefined;
  const shown = floating ? open && Boolean(anchorEl) : true;
  const nextRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  // Tip: focus Got it when it opens next to its anchor; put focus back on the anchor when it
  // closes, unless focus has already moved somewhere else on purpose.
  useEffect(() => {
    if (!floating || isSource || !shown) return;
    const raf = requestAnimationFrame(() => nextRef.current?.focus());
    const anchor = anchorEl;
    const card = cardRef.current;
    return () => {
      cancelAnimationFrame(raf);
      const active = document.activeElement;
      if (!active || active === document.body || card?.contains(active)) anchor?.focus();
    };
  }, [floating, isSource, shown, anchorEl]);

  // Source label: describe the anchor (the number it explains) while it shows.
  useEffect(() => {
    if (!isSource || !anchorEl || !shown) return;
    const before = anchorEl.getAttribute("aria-describedby");
    const ids = new Set((before ?? "").split(/\s+/).filter(Boolean));
    ids.add(cardId);
    anchorEl.setAttribute("aria-describedby", [...ids].join(" "));
    return () => {
      if (before === null) anchorEl.removeAttribute("aria-describedby");
      else anchorEl.setAttribute("aria-describedby", before);
    };
  }, [isSource, anchorEl, shown, cardId]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (!e.defaultPrevented && !isSource && e.key === "Escape" && onDismiss) {
      e.preventDefault();
      onDismiss();
    }
  };

  const setRefs = (node: HTMLDivElement | null) => {
    cardRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const card = isSource ? (
    <Card ref={setRefs} id={cardId} source {...rest}>
      <p className="source">{source}</p>
    </Card>
  ) : (
    <Card
      ref={setRefs}
      id={cardId}
      source={false}
      role="dialog"
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      <p className="title" id={titleId}>
        {title}
      </p>
      {body !== undefined && body !== null && body !== "" ? (
        <p className="body">{body}</p>
      ) : null}
      <div className="row">
        {step !== undefined && steps !== undefined ? (
          <p className="meta">
            <span aria-hidden>
              {step} / {steps}
            </span>
            <span className="sr">
              Step {step} of {steps}
            </span>
          </p>
        ) : null}
        <div className="actions">
          {onDismiss ? (
            <WizButton variant="tertiary" size="sm" label={dismissLabel} onClick={onDismiss} />
          ) : null}
          {onNext ? (
            <WizButton
              ref={nextRef}
              variant="tertiary"
              size="sm"
              label={nextLabel}
              onClick={onNext}
            />
          ) : null}
        </div>
      </div>
    </Card>
  );

  if (!floating) return card;
  return (
    <Popper
      open={shown}
      anchorEl={anchorEl}
      placement={placement}
      disablePortal={disablePortal}
      modifiers={[
        { name: "offset", options: { offset: [0, OFFSET] } },
        { name: "preventOverflow", options: { padding: OFFSET } },
      ]}
      // Popper defaults its wrapper to role="tooltip"; the card carries its own role.
      role="presentation"
      sx={{ zIndex: (theme) => theme.zIndex.tooltip }}
    >
      {card}
    </Popper>
  );
});
