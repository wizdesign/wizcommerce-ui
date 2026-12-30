"use client";

import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { styled } from "@mui/material/styles";
import { ChevronLeftIcon } from "@wizdesign/icons/ChevronLeftIcon";
import { ChevronRightIcon } from "@wizdesign/icons/ChevronRightIcon";
import { color, omitProps, space, textStyle } from "../theme";
import { WizNavIconButton } from "../WizNavIconButton";
import { WizWeekDay } from "../WizWeekDay";
import type { WizWeekStripProps } from "./WizWeekStrip.types";

// Below this width a pager strip becomes the phone layout: 7 × 44 px cells + 6 gaps + two 24 px
// buttons with their gaps. Measured on the strip itself, so it also works in a narrow card.
const PHONE_BELOW = 388;
// WizWeekDay's focus ring sits 4 px outside the cell (focusRing inset -4).
const RING = 4;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Measured from the Figma set (61899:1290). Default: 8 px top/bottom, no side padding, 4 px
// between cells and pager buttons. Phone: a column, the month 8 px above the days.
const Root = styled("div", { shouldForwardProp: omitProps("phone") })<{ phone: boolean }>(
  ({ theme, phone }) => ({
    display: "flex",
    gap: space(theme, "desktop", phone ? "component/sm" : "component/xs"),
    padding: `${space(theme, "desktop", "component/sm")} 0`,
    background: color(theme, "background/surface"),
    ...(phone
      ? { flexDirection: "column", alignItems: "stretch", minWidth: 0 }
      : { alignItems: "center" }),
  }),
);

const Days = styled("div")(({ theme }) => ({
  display: "flex",
  flex: "1 1 auto",
  gap: space(theme, "desktop", "component/xs"),
  minWidth: 0,
}));

// The phone row scrolls with the browser's own scrolling (no snapping). Its padding keeps the
// focus ring inside the scroll area; the vertical negative margin puts the days back where Figma
// has them (there's no side margin, so the row never pokes past the strip). `contain:
// inline-size` stops the long row from widening a shrink-to-fit parent.
const Scroll = styled(Days)({
  overflowX: "auto",
  overflowY: "hidden",
  padding: RING,
  margin: `${-RING}px 0`,
  contain: "inline-size",
  overscrollBehaviorX: "contain",
  // Touch screens swipe; a mouse in a narrow card needs the scrollbar to reach other weeks.
  "@media (pointer: coarse)": {
    scrollbarWidth: "none",
    "&::-webkit-scrollbar": { display: "none" },
  },
});

const Month = styled("div")(({ theme }) => ({
  ...textStyle(theme, "Text/SM/Semibold"),
  color: color(theme, "text/primary"),
}));

// WizWeekDay's 52 px stays the base (and the strip's content width); cells grow from it and can
// shrink to 44 px when the pager takes room.
const Day = styled(WizWeekDay)({
  flex: "1 1 52px",
  minWidth: 44,
});

// In the phone layout the days keep their 52 px and are cut off at the edges.
const PhoneDay = styled(WizWeekDay)({ flex: "0 0 52px" });

const valid = (d: unknown): d is Date => d instanceof Date && !Number.isNaN(d.getTime());

// API data can send a string or null for a date: anything that isn't a real Date never matches.
const sameDay = (a: unknown, b: unknown) =>
  valid(a) &&
  valid(b) &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
// Whole days from a to b, safe across daylight-saving changes.
const daysBetween = (a: Date, b: Date) =>
  Math.round(
    (Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) -
      Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) /
      86_400_000,
  );
const whole = (n: unknown, fallback: number) =>
  typeof n === "number" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;

const reducedMotion = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * The seven-day picker on dashboards and agendas: weekday and date per cell, today marked, one
 * day selected. It picks a day within the week; `pager` adds previous / next-week buttons.
 *
 * The days are a single-select `role="listbox"` of WizWeekDay options, one Tab stop: Left/Right
 * move through the week and select as they go, Home/End jump to the ends. Each day is named with
 * its full date ("Wednesday 29 July"). When the selection changes, announce the agenda's update
 * politely from the view that follows it.
 *
 * With `pager` on and less than 388 px, it becomes the phone layout: the month above and a row
 * of days that scrolls sideways across several weeks. Scrolling never changes the selection;
 * only a tap, a click or the keyboard does, and Left/Right carry on into the next week.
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
    weeksBefore,
    weeksAfter,
    label,
    locale = "en-GB",
    ...rest
  },
  ref,
) {
  const root = useRef<HTMLDivElement | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const [narrow, setNarrow] = useState(false);
  const phone = pager && narrow;

  const start = valid(weekStart) ? weekStart : new Date();
  const today = valid(todayProp) ? todayProp : new Date();

  // Default: one week. Phone: whole weeks around weekStart's week, grown to reach `selected`.
  let first = start;
  let count = 7;
  if (phone) {
    first = addDays(start, -7 * whole(weeksBefore, 4));
    let last = addDays(start, 7 * (whole(weeksAfter, 8) + 1) - 1);
    if (valid(selected)) {
      const weekOfSelected = addDays(start, 7 * Math.floor(daysBetween(start, selected) / 7));
      if (selected < first) first = weekOfSelected;
      if (selected > last) last = addDays(weekOfSelected, 6);
    }
    count = daysBetween(first, last) + 1;
  }
  const days = Array.from({ length: count }, (_, i) => addDays(first, i));
  const disabled = days.map((d) => !!isDayDisabled?.(d));
  const picked = days.findIndex((d) => sameDay(d, selected));
  // One Tab stop: the selected day if it can be picked, else today if it can be, else the first
  // day of weekStart's week that can be. A disabled button can't take focus, so Tab would skip
  // the whole strip.
  const todayAt = days.findIndex((d) => sameDay(d, today));
  const startAt = daysBetween(first, start);
  const firstOpen = (from: number) => {
    for (let i = Math.max(from, 0); i < count; i++) if (!disabled[i]) return i;
    return Math.max(disabled.indexOf(false), 0);
  };
  const stop =
    picked >= 0 && !disabled[picked]
      ? picked
      : todayAt >= 0 && !disabled[todayAt]
        ? todayAt
        : firstOpen(startAt);

  const short = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const full = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const heading = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
  const monthName = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });

  // ---- Phone layout: measuring and scrolling ------------------------------------------------

  // The strip's own width decides the layout. Without ResizeObserver (server, old browsers) it
  // stays the default layout.
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!pager || !el || typeof ResizeObserver === "undefined") {
      setNarrow(false);
      return;
    }
    const ro = new ResizeObserver((entries) => {
      const width = entries[entries.length - 1]?.contentRect.width ?? el.clientWidth;
      setNarrow(width > 0 && width < PHONE_BELOW);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [pager]);

  const boxOf = (el: HTMLElement) => {
    const box = scroller.current!;
    const b = box.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { box, b, r };
  };
  const centre = (el: HTMLElement, smooth: boolean) => {
    const { box, b, r } = boxOf(el);
    const left = box.scrollLeft + (r.left - b.left) - (b.width - r.width) / 2;
    if (smooth && typeof box.scrollTo === "function")
      box.scrollTo({ left, behavior: "smooth" });
    else box.scrollLeft = left;
  };
  // Just enough scrolling to show the day and its focus ring.
  const reveal = (el: HTMLElement) => {
    const { box, b, r } = boxOf(el);
    if (r.left - RING < b.left) box.scrollLeft += r.left - RING - b.left;
    else if (r.right + RING > b.right) box.scrollLeft += r.right + RING - b.right;
  };
  const inView = (el: HTMLElement) => {
    const { b, r } = boxOf(el);
    return r.left >= b.left && r.right <= b.right;
  };

  // The month is that of the day in the middle; `anchor` remembers that day and where it sits,
  // so the row stays put when the range changes (the app updating weekStart, say).
  const [middle, setMiddle] = useState<Date | null>(null);
  const anchor = useRef<{ key: string; offset: number } | null>(null);
  const measure = () => {
    const box = scroller.current;
    if (!box) return;
    const b = box.getBoundingClientRect();
    // Not laid out yet (hidden, or a test DOM): keep the month of the selected day.
    if (!b.width) return;
    const mid = b.left + b.width / 2;
    let best = -1;
    let bestGap = Infinity;
    cells.current.forEach((c, i) => {
      if (!c || i >= count) return;
      const r = c.getBoundingClientRect();
      const gap = Math.abs(r.left + r.width / 2 - mid);
      if (gap < bestGap) {
        bestGap = gap;
        best = i;
      }
    });
    const day = days[best];
    const cell = cells.current[best];
    if (!day || !cell) return;
    anchor.current = {
      key: day.toDateString(),
      offset: cell.getBoundingClientRect().left - b.left,
    };
    setMiddle((m) => (sameDay(m, day) ? m : day));
  };
  const frame = useRef(0);
  const onScroll = () => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      measure();
    });
  };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const firstKey = first.toDateString();
  const selectedKey = valid(selected) ? selected.toDateString() : "";
  const shown = useRef(false);
  const lastSelected = useRef(selectedKey);
  // Set by a tap, click or arrow key: that day is already in view, so the row doesn't move.
  const userPick = useRef("");

  // 1. Keep the anchored day where it was when the range moves.
  useIsoLayoutEffect(() => {
    if (!phone || !shown.current || !anchor.current) return;
    const i = days.findIndex((d) => d.toDateString() === anchor.current!.key);
    const cell = cells.current[i];
    if (!cell || !scroller.current) return;
    const b = scroller.current.getBoundingClientRect();
    scroller.current.scrollLeft +=
      cell.getBoundingClientRect().left - b.left - anchor.current.offset;
  }, [phone, firstKey]);

  // 2. Open with the selected day in the middle, or today, or the middle of weekStart's week.
  useIsoLayoutEffect(() => {
    if (!phone) {
      shown.current = false;
      return;
    }
    if (shown.current) return;
    const target = picked >= 0 ? picked : todayAt >= 0 ? todayAt : startAt + 3;
    const cell = cells.current[target];
    if (cell && scroller.current) centre(cell, false);
    shown.current = true;
    lastSelected.current = selectedKey;
    measure();
  }, [phone]);

  // 3. The app picked a day that's out of view: bring it to the middle.
  useIsoLayoutEffect(() => {
    if (!phone || !shown.current || selectedKey === lastSelected.current) return;
    lastSelected.current = selectedKey;
    if (selectedKey === userPick.current) return;
    const cell = cells.current[picked];
    if (cell && !inView(cell)) centre(cell, !reducedMotion());
  }, [phone, selectedKey]);

  // ---- Choosing a day -----------------------------------------------------------------------

  const go = (i: number, fromKeyboard: boolean) => {
    const cell = cells.current[i];
    if (phone && cell) {
      // A tap never moves the row; the keyboard scrolls just enough to show the day.
      cell.focus({ preventScroll: true });
      if (fromKeyboard) reveal(cell);
    } else cell?.focus();
    if (i !== picked) {
      userPick.current = days[i]!.toDateString();
      onSelect?.(days[i]!);
    }
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Alt/Cmd + arrow is the browser's back and forward; leave modified keys alone.
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const from = cells.current.findIndex((c, i) => i < count && c === document.activeElement);
    if (from < 0) return;
    const open = (i: number) => i >= 0 && i < count && !disabled[i];
    const walk = (i: number, step: number, lo: number, hi: number) => {
      for (let j = i; j >= lo && j <= hi; j += step) if (open(j)) return j;
      return -1;
    };
    // Home/End stay within the focused day's week; Left/Right carry on across weeks (phone).
    const weekLo = from - ((((from - startAt) % 7) + 7) % 7);
    const weekHi = weekLo + 6;
    const to =
      e.key === "ArrowRight"
        ? walk(from + 1, 1, 0, count - 1)
        : e.key === "ArrowLeft"
          ? walk(from - 1, -1, 0, count - 1)
          : e.key === "Home"
            ? walk(Math.max(weekLo, 0), 1, 0, Math.min(weekHi, count - 1))
            : e.key === "End"
              ? walk(Math.min(weekHi, count - 1), -1, Math.max(weekLo, 0), count - 1)
              : -2;
    if (to === -2) return;
    e.preventDefault();
    if (to >= 0) go(to, true);
  };

  const setRoot = (el: HTMLDivElement | null) => {
    root.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  const renderDays = (Cell: typeof Day) =>
    days.map((d, i) => (
      <Cell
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
        onClick={() => go(i, false)}
      />
    ));

  if (phone) {
    const shownMonth =
      middle ?? days[picked >= 0 ? picked : todayAt >= 0 ? todayAt : startAt + 3];
    return (
      <Root ref={setRoot} phone {...rest}>
        {/* Not a live region: it changes on every scroll. */}
        <Month>{shownMonth ? monthName.format(shownMonth) : null}</Month>
        <Scroll
          ref={scroller}
          role="listbox"
          aria-orientation="horizontal"
          aria-label={label ?? "Choose a day"}
          onKeyDown={onKeyDown}
          onScroll={onScroll}
        >
          {renderDays(PhoneDay)}
        </Scroll>
      </Root>
    );
  }

  return (
    <Root ref={setRoot} phone={false} {...rest}>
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
        {renderDays(Day)}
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
