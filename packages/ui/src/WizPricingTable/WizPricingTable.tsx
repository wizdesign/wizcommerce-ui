"use client";

import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  useEffect,
  useImperativeHandle,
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

const Root = styled("div")(({ theme }) => ({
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

/** The WizPricingTier children, looking inside fragments; anything else is ignored. */
function tiersOf(children: ReactNode): WizPricingTierProps[] {
  const out: WizPricingTierProps[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === Fragment)
      out.push(...tiersOf((child as ReactElement<{ children?: ReactNode }>).props.children));
    else if (child.type === WizPricingTier) out.push(child.props as WizPricingTierProps);
  });
  return out;
}

/** "201–300" → "201 to 300", "501+" → "501 or more". */
function spoken(range: string): string {
  return String(range ?? "")
    .replace(/\s*[–—-]\s*/g, " to ")
    .replace(/\s*\+\s*$/, " or more");
}

/** The first whole number in a range: "1,000–1,999" → 1000. */
function lowest(range: string): number {
  const m = /\d[\d,]*/.exec(String(range ?? ""));
  return m ? Number(m[0].replace(/,/g, "")) : NaN;
}

function activeIndex(tiers: WizPricingTierProps[], quantity: number | undefined): number {
  if (typeof quantity === "number" && Number.isFinite(quantity) && tiers.length) {
    let found = 0;
    tiers.forEach((t, i) => {
      if (lowest(t.range) <= quantity) found = i;
    });
    return found;
  }
  return tiers.findIndex((t) => t.active === true);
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
      caption = "Volume pricing",
      quantity,
      activeLabel = "your price",
      announce = nowEach,
      ...rest
    },
    ref,
  ) {
    const tiers = tiersOf(children);
    const current = activeIndex(tiers, quantity);
    const price = current >= 0 ? tiers[current]?.price : undefined;

    // When the table is wider than its container it scrolls; then keyboard users can focus it.
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current as HTMLDivElement);
    const [scrolls, setScrolls] = useState(false);
    useEffect(() => {
      const el = root.current;
      if (!el || typeof ResizeObserver === "undefined") return;
      const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
      const ro = new ResizeObserver(check);
      ro.observe(el);
      check();
      return () => ro.disconnect();
    }, []);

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
          <Table>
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
