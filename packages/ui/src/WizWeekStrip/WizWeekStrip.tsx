"use client";

import { forwardRef, useRef, type KeyboardEvent } from "react";
import { styled } from "@mui/material/styles";
import { ChevronLeftIcon } from "@wizdesign/icons/ChevronLeftIcon";
import { ChevronRightIcon } from "@wizdesign/icons/ChevronRightIcon";
import { color, space } from "../theme";
import { WizNavIconButton } from "../WizNavIconButton";
import { WizWeekDay } from "../WizWeekDay";
import type { WizWeekStripProps } from "./WizWeekStrip.types";

// Measured from the Figma main component (54435:34797): 8 px top/bottom, no side padding, 4 px
// between cells and pager buttons. Cells are WizWeekDay (52 × 60) and grow equally when the
// strip is stretched; below 44 px each they would stop being comfortable touch targets.
const Root = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: space(theme, "desktop", "component/xs"),
  padding: `${space(theme, "desktop", "component/sm")} 0`,
  background: color(theme, "background/surface"),
}));

const Days = styled("div")(({ theme }) => ({
  display: "flex",
  flex: "1 1 auto",
  gap: space(theme, "desktop", "component/xs"),
  minWidth: 0,
}));

// WizWeekDay's 52 px stays the base (and the strip's content width); cells grow from it and can
// shrink to 44 px when the pager takes room.
const Day = styled(WizWeekDay)({
  flex: "1 1 52px",
  minWidth: 44,
});

const valid = (d: unknown): d is Date => d instanceof Date && !Number.isNaN(d.getTime());

// API data can send a string or null for a date: anything that isn't a real Date never matches.
const sameDay = (a: unknown, b: unknown) =>
  valid(a) &&
  valid(b) &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/**
 * The seven-day picker on dashboards and agendas: weekday and date per cell, today marked, one
 * day selected. It picks a day within the week; `pager` adds previous / next-week buttons.
 *
 * The days are a single-select `role="listbox"` of WizWeekDay options, one Tab stop: Left/Right
 * move through the week and select as they go, Home/End jump to the ends. Each day is named with
 * its full date ("Wednesday 29 July"). When the selection changes, announce the agenda's update
 * politely from the view that follows it.
 */
export const WizWeekStrip = forwardRef<HTMLDivElement, WizWeekStripProps>(function WizWeekStrip(
  {
    weekStart,
    selected,
    onSelect,
    today: todayProp,
    isDayDisabled,
    pager = false,
    onPreviousWeek,
    onNextWeek,
    label,
    locale = "en-GB",
    ...rest
  },
  ref,
) {
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const start = valid(weekStart) ? weekStart : new Date();
  const today = valid(todayProp) ? todayProp : new Date();
  const days = Array.from(
    { length: 7 },
    (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i),
  );
  const disabled = days.map((d) => !!isDayDisabled?.(d));
  const picked = days.findIndex((d) => sameDay(d, selected));
  // One Tab stop: the selected day if it can be picked, else today if it can be, else the first
  // day that can be. A disabled button can't take focus, so Tab would skip the whole week.
  const todayAt = days.findIndex((d) => sameDay(d, today));
  const stop =
    picked >= 0 && !disabled[picked]
      ? picked
      : todayAt >= 0 && !disabled[todayAt]
        ? todayAt
        : Math.max(disabled.indexOf(false), 0);

  const short = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const full = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const heading = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });

  const go = (i: number) => {
    cells.current[i]?.focus();
    if (i !== picked) onSelect?.(days[i]!);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Alt/Cmd + arrow is the browser's back and forward; leave modified keys alone.
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const from = cells.current.findIndex((c) => c === document.activeElement);
    if (from < 0) return;
    const open = (i: number) => i >= 0 && i < 7 && !disabled[i];
    const walk = (i: number, step: number) => {
      for (let j = i; j >= 0 && j < 7; j += step) if (open(j)) return j;
      return -1;
    };
    const to =
      e.key === "ArrowRight"
        ? walk(from + 1, 1)
        : e.key === "ArrowLeft"
          ? walk(from - 1, -1)
          : e.key === "Home"
            ? walk(0, 1)
            : e.key === "End"
              ? walk(6, -1)
              : -2;
    if (to === -2) return;
    e.preventDefault();
    if (to >= 0) go(to);
  };

  return (
    <Root ref={ref} {...rest}>
      {pager ? (
        <WizNavIconButton
          size="xs"
          icon={ChevronLeftIcon}
          aria-label="Previous week"
          onClick={onPreviousWeek}
        />
      ) : null}
      <Days
        role="listbox"
        aria-orientation="horizontal"
        aria-label={label ?? `Week of ${heading.format(start)}`}
        onKeyDown={onKeyDown}
      >
        {days.map((d, i) => (
          <Day
            key={d.toDateString()}
            ref={(el: HTMLButtonElement | null) => {
              cells.current[i] = el;
            }}
            weekday={short.format(d).replace(/\.$/, "").toUpperCase()}
            date={String(d.getDate()).padStart(2, "0")}
            aria-label={full.format(d)}
            selected={i === picked}
            today={i === todayAt}
            disabled={disabled[i]}
            tabIndex={i === stop ? 0 : -1}
            onClick={() => go(i)}
          />
        ))}
      </Days>
      {pager ? (
        <WizNavIconButton
          size="xs"
          icon={ChevronRightIcon}
          aria-label="Next week"
          onClick={onNextWeek}
        />
      ) : null}
    </Root>
  );
});
