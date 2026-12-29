"use client";

import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { styled } from "@mui/material/styles";
import { color, corner, space, textStyle, visuallyHidden } from "../theme";
import { WizPricingTier } from "../WizPricingTier/WizPricingTier";
import type { WizPricingTierProps } from "../WizPricingTier/WizPricingTier.types";
import type { WizPricingTableProps } from "./WizPricingTable.types";

declare const process: { env: { NODE_ENV?: string } };
const warn = (message: string) => {
  if (process.env.NODE_ENV !== "production") console.warn(`WizPricingTable: ${message}`);
};
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const Root = styled("div")(({ theme }) => ({
  // Keeps the hidden screen-reader text (position: absolute) inside the scrolling box; without it
  // that text escapes and makes the whole page scroll sideways on phones.
  position: "relative",
  width: "fit-content",
  maxWidth: "100%",
  // Narrow screens: the table scrolls sideways inside its container.
  overflowX: "auto",
  borderRadius: corner(theme, "xs"),
  background: color(theme, "background/surface"),
  "& .sr": visuallyHidden,
  // The design-system ring (2 px border/focus, 2 px gap) as an outline: a scroller clips the
  // usual ::before ring.
  outline: "none",
  "&:focus-visible": {
    outline: `2px solid ${color(theme, "border/focus")}`,
    outlineOffset: 2,
  },
}));

const Table = styled("table")(({ theme }) => {
  // Figma's strokes sit inside each tier without taking space, so they are inset shadows here.
  const line = (token: "border/default" | "border/bold", ...sides: string[]) =>
    sides
      .map(
        (s) =>
          `inset ${{ top: "0 1px", bottom: "0 -1px", left: "1px 0", right: "-1px 0" }[s]} 0 ${color(theme, token)}`,
      )
      .join(", ");
  return {
    borderCollapse: "separate",
    borderSpacing: 0,
    "& caption": visuallyHidden,
    "& th, & td": {
      textAlign: "center",
      whiteSpace: "nowrap",
      paddingLeft: space(theme, "desktop", "component/lg"),
      paddingRight: space(theme, "desktop", "component/lg"),
    },
    "& th": {
      ...textStyle(theme, "Text/XS/Regular"),
      color: color(theme, "text/tertiary"),
      paddingTop: space(theme, "desktop", "component/sm"),
      paddingBottom: space(theme, "desktop", "component/xs"),
      boxShadow: line("border/default", "top", "right"),
    },
    "& td": {
      ...textStyle(theme, "Text/SM/Regular"),
      color: color(theme, "text/primary"),
      paddingTop: 0,
      paddingBottom: space(theme, "desktop", "component/sm"),
      boxShadow: line("border/default", "bottom", "right"),
    },
    // Each tier draws its right divider; the first also closes the table's left edge.
    "& th.first": { boxShadow: line("border/default", "top", "right", "left") },
    "& td.first": { boxShadow: line("border/default", "bottom", "right", "left") },
    "& .active": { background: color(theme, "background/canvas") },
    "& th.active": {
      color: color(theme, "text/secondary"),
      boxShadow: line("border/bold", "top", "right", "left"),
    },
    "& td.active": {
      ...textStyle(theme, "Text/SM/Semibold"),
      boxShadow: line("border/bold", "bottom", "right", "left"),
    },
  };
});

/** A WizPricingTier element, matched by identity or by its marker (two copies of the module). */
function isTier(type: unknown): boolean {
  return (
    type === WizPricingTier ||
    (typeof type === "function" &&
      (type as { wizPricingTier?: boolean }).wizPricingTier === true)
  );
}

/** The WizPricingTier children, looking inside fragments, and how many other children there were. */
function tiersOf(children: ReactNode): { tiers: WizPricingTierProps[]; ignored: number } {
  const tiers: WizPricingTierProps[] = [];
  let ignored = 0;
  Children.forEach(children, (child) => {
    if (child === null || child === undefined || typeof child === "boolean") return;
    if (typeof child === "string" && child.trim() === "") return;
    if (!isValidElement(child)) {
      ignored += 1;
      return;
    }
    if (child.type === Fragment) {
      const inner = tiersOf((child as ReactElement<{ children?: ReactNode }>).props.children);
      tiers.push(...inner.tiers);
      ignored += inner.ignored;
    } else if (isTier(child.type)) tiers.push(child.props as WizPricingTierProps);
    else ignored += 1;
  });
  return { tiers, ignored };
}

/** "201–300" → "201 to 300", "501+" → "501 or more". */
function spoken(range: string): string {
  return String(range ?? "")
    .replace(/\s*[–—-]\s*/g, " to ")
    .replace(/\s*\+\s*$/, " or more");
}

// A plain whole number, with or without thousands commas: 1, 200, 1000, 1,000.
const NUMBER = String.raw`(\d{1,3}(?:,\d{3})+|\d+)`;
// "201–300", "1,000–1,999", "501+" or "50". Anything else ("1.000–1.999", "1k+") is unreadable.
const PLAIN = new RegExp(String.raw`^\s*${NUMBER}\s*(?:[–—-]\s*${NUMBER}\s*|\+\s*)?$`);

/** Where a tier starts: its `min`, or the start of a plain `range` label; NaN when unreadable. */
function startOf(tier: WizPricingTierProps): number {
  if (typeof tier.min === "number" && Number.isFinite(tier.min)) return tier.min;
  const m = PLAIN.exec(String(tier.range ?? ""));
  return m ? Number(m[1]!.replace(/,/g, "")) : NaN;
}

/** The highlighted tier, and the ranges whose start couldn't be read. */
function activeIndex(
  tiers: WizPricingTierProps[],
  quantity: number | undefined,
): { index: number; unreadable: string[] } {
  if (typeof quantity === "number" && Number.isFinite(quantity) && tiers.length) {
    const starts = tiers.map(startOf);
    const unreadable = tiers.filter((_, i) => Number.isNaN(starts[i])).map((t) => t.range);
    if (unreadable.length) return { index: -1, unreadable };
    let found = 0;
    starts.forEach((start, i) => {
      if (start <= quantity) found = i;
    });
    return { index: found, unreadable };
  }
  return { index: tiers.findIndex((t) => t.active === true), unreadable: [] };
}

const reducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Scrolls the box so the cell sits in its middle, or as close as the box can get. */
function centre(box: HTMLElement, cell: HTMLElement, smooth: boolean) {
  const b = box.getBoundingClientRect();
  const c = cell.getBoundingClientRect();
  const left = Math.max(
    0,
    box.scrollLeft + c.left - b.left + c.width / 2 - box.clientWidth / 2,
  );
  if (smooth && typeof box.scrollTo === "function") box.scrollTo({ left, behavior: "smooth" });
  else box.scrollLeft = left;
}

const nowEach = (price: string) => `Now ${price} each`;

/**
 * Volume pricing for a product: one WizPricingTier per quantity range, smallest first, with the
 * tier that applies to the current quantity highlighted. Renders a real `<table>`, so each price
 * is read with its range.
 */
export const WizPricingTable = forwardRef<HTMLDivElement, WizPricingTableProps>(
  function WizPricingTable(
    {
      children,
      tiers: tiersProp,
      caption = "Volume pricing",
      quantity,
      activeLabel = "your price",
      announce = nowEach,
      ...rest
    },
    ref,
  ) {
    const fromChildren = tiersOf(children);
    const tiers = tiersProp ?? fromChildren.tiers;
    const ignored = tiersProp ? 0 : fromChildren.ignored;
    const { index: current, unreadable } = activeIndex(tiers, quantity);
    const price = current >= 0 ? tiers[current]?.price : undefined;

    // Development warnings, once per distinct problem rather than on every render.
    const unreadableKey = unreadable.join("\u0000");
    useEffect(() => {
      if (unreadableKey)
        warn(
          `can't tell where these tiers start, so no tier is highlighted: ${unreadable
            .map((r) => `"${r}"`)
            .join(", ")}. Give each tier a \`min\`, e.g. <WizPricingTier min={1000} … />.`,
        );
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [unreadableKey]);
    useEffect(() => {
      if (ignored)
        warn(
          `${ignored} ${ignored === 1 ? "child is" : "children are"} not a WizPricingTier and ${
            ignored === 1 ? "was" : "were"
          } ignored. Put WizPricingTier elements directly inside, or pass the tiers as data with the \`tiers\` prop.`,
        );
    }, [ignored]);

    // When the table is wider than its container it scrolls; then keyboard users can focus it.
    // Both the box and the table are observed: tiers that arrive later grow the table, not the box.
    const root = useRef<HTMLDivElement>(null);
    const table = useRef<HTMLTableElement>(null);
    useImperativeHandle(ref, () => root.current as HTMLDivElement);
    const [scrolls, setScrolls] = useState(false);
    const hasTable = tiers.length > 0;
    useEffect(() => {
      const el = root.current;
      if (!el) return;
      const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
      check();
      if (typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(check);
      ro.observe(el);
      if (table.current) ro.observe(table.current);
      return () => ro.disconnect();
    }, [hasTable]);

    // Keep the highlighted tier in view when the table scrolls: centred without animation the first
    // time, then scrolled to whenever it changes. Otherwise the scroll position is left alone.
    const shown = useRef<number | null>(null);
    useIsoLayoutEffect(() => {
      const box = root.current;
      const cell = table.current?.querySelector<HTMLElement>("th.active");
      if (!scrolls || !box || !cell || current < 0) return;
      if (shown.current === current) return;
      const first = shown.current === null;
      shown.current = current;
      centre(box, cell, !first && !reducedMotion());
    }, [scrolls, current]);

    // Announce only changes, not the first render.
    const [message, setMessage] = useState("");
    const previous = useRef(current);
    useEffect(() => {
      if (previous.current === current) return;
      previous.current = current;
      if (typeof announce === "function" && price !== undefined)
        setMessage(announce(String(price)));
    }, [current, price, announce]);

    const cls = (i: number) =>
      [i === current ? "active" : "", i === 0 ? "first" : ""].filter(Boolean).join(" ") ||
      undefined;

    return (
      <Root
        ref={root}
        {...(scrolls ? { tabIndex: 0, role: "region", "aria-label": caption } : {})}
        {...rest}
      >
        {tiers.length > 0 && (
          <Table ref={table}>
            <caption>{caption}</caption>
            <thead>
              <tr>
                {tiers.map((t, i) => (
                  <th key={i} scope="col" className={cls(i)}>
                    <span aria-hidden="true">{t.range}</span>
                    <span className="sr">{t.rangeLabel ?? spoken(t.range)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {tiers.map((t, i) => (
                  <td key={i} className={cls(i)}>
                    {t.price}
                    {i === current && <span className="sr">, {activeLabel}</span>}
                  </td>
                ))}
              </tr>
            </tbody>
          </Table>
        )}
        {announce !== false && (
          <div className="sr" role="status" aria-live="polite">
            {message}
          </div>
        )}
      </Root>
    );
  },
);
