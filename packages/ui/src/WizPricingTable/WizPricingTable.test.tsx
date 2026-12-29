import { act, render, screen, within } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { WizPricingTier } from "../WizPricingTier/WizPricingTier";
import { WizPricingTable } from "./WizPricingTable";

const tiers = (
  <>
    <WizPricingTier range="1–200" price="$12.00" />
    <WizPricingTier range="201–300" price="$11.40" />
    <WizPricingTier range="501+" price="$9.60" />
  </>
);

describe("WizPricingTable", () => {
  it("is a captioned table with ranges as column headers and prices in one row", () => {
    render(<WizPricingTable quantity={1}>{tiers}</WizPricingTable>);
    const table = screen.getByRole("table", { name: "Volume pricing" });
    const headers = within(table).getAllByRole("columnheader");
    expect(headers.map((h) => h.textContent)).toEqual([
      "1–2001 to 200",
      "201–300201 to 300",
      "501+501 or more",
    ]);
    expect(within(table).getAllByRole("cell")).toHaveLength(3);
  });

  it("reads ranges in words, not the dash or plus sign", () => {
    render(<WizPricingTable>{tiers}</WizPricingTable>);
    const header = screen.getAllByRole("columnheader")[2]!;
    expect(header.querySelector("[aria-hidden='true']")).toHaveTextContent("501+");
    expect(header).toHaveTextContent("501 or more");
  });

  it("picks the Active tier from the quantity, the first while below every range", () => {
    const { rerender } = render(<WizPricingTable quantity={250}>{tiers}</WizPricingTable>);
    expect(screen.getByText(/your price/).closest("td")).toHaveTextContent("$11.40");
    rerender(<WizPricingTable quantity={0}>{tiers}</WizPricingTable>);
    expect(screen.getByText(/your price/).closest("td")).toHaveTextContent("$12.00");
    rerender(<WizPricingTable quantity={9000}>{tiers}</WizPricingTable>);
    expect(screen.getByText(/your price/).closest("td")).toHaveTextContent("$9.60");
  });

  it("uses each tier's active when there is no quantity", () => {
    render(
      <WizPricingTable>
        <WizPricingTier range="1–49" price="$14.00" />
        <WizPricingTier range="50+" price="$12.50" active />
      </WizPricingTable>,
    );
    expect(screen.getByText(/your price/).closest("td")).toHaveTextContent("$12.50");
  });

  it("announces a new tier politely, but not on the first render", () => {
    const { rerender } = render(<WizPricingTable quantity={100}>{tiers}</WizPricingTable>);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("");
    rerender(<WizPricingTable quantity={250}>{tiers}</WizPricingTable>);
    expect(status).toHaveTextContent("Now $11.40 each");
  });

  it("ignores children that are not tiers, warns, and renders no table without tiers", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <WizPricingTable>
        {"text"}
        <span>not a tier</span>
      </WizPricingTable>,
    );
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.queryByText("not a tier")).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      expect.stringMatching(/2 children are not a WizPricingTier/),
    );
  });
});

describe("WizPricingTable tier starts", () => {
  afterEach(() => vi.restoreAllMocks());
  const priceCell = () => screen.queryByText(/your price/)?.closest("td") ?? null;

  it("uses each tier's min when it is set", () => {
    render(
      <WizPricingTable quantity={600}>
        <WizPricingTier range="1–999" min={1} price="$12.00" />
        <WizPricingTier range="1.000–1.999" min={1000} price="$11.00" />
        <WizPricingTier range="2.000+" min={2000} price="$10.00" />
      </WizPricingTable>,
    );
    expect(priceCell()).toHaveTextContent("$12.00");
  });

  it("reads plain labels, commas included", () => {
    render(
      <WizPricingTable quantity={1500}>
        <WizPricingTier range="1–999" price="$12.00" />
        <WizPricingTier range="1,000–1,999" price="$11.00" />
        <WizPricingTier range="2,000+" price="$10.00" />
      </WizPricingTable>,
    );
    expect(priceCell()).toHaveTextContent("$11.00");
  });

  it.each([
    [
      ["1–999", "1.000–1.999", "2.000+"],
      ['"1.000–1.999"', '"2.000+"'],
    ],
    [["1–999", "1k+"], ['"1k+"']],
  ])("highlights nothing and warns when a start can't be read: %j", (ranges, named) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <WizPricingTable quantity={600}>
        {ranges.map((r, i) => (
          <WizPricingTier key={r} range={r} price={`$${12 - i}.00`} />
        ))}
      </WizPricingTable>,
    );
    expect(priceCell()).toBeNull();
    expect(document.querySelector(".active")).toBeNull();
    const message = String(warn.mock.calls[0]?.[0]);
    expect(message).toMatch(/no tier is highlighted/);
    for (const n of named) expect(message).toContain(n);
  });
});

describe("WizPricingTable tiers prop and wrapped tiers", () => {
  afterEach(() => vi.restoreAllMocks());

  it("takes the tiers as data", () => {
    render(
      <WizPricingTable
        quantity={250}
        tiers={[
          { range: "1–200", price: "$12.00" },
          { range: "201+", price: "$11.40" },
        ]}
      />,
    );
    expect(screen.getAllByRole("cell")).toHaveLength(2);
    expect(screen.getByText(/your price/).closest("td")).toHaveTextContent("$11.40");
  });

  it("warns about a tier wrapped in another component", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const MyTier = () => <WizPricingTier range="1–200" price="$12.00" />;
    render(
      <WizPricingTable>
        <MyTier />
        <WizPricingTier range="201+" price="$11.40" />
      </WizPricingTable>,
    );
    expect(screen.getAllByRole("cell")).toHaveLength(1);
    expect(warn).toHaveBeenCalledWith(expect.stringMatching(/1 child is not a WizPricingTier/));
  });

  it("recognises a tier from a second copy of the module by its marker", () => {
    const Copy = Object.assign(() => null, { wizPricingTier: true as const });
    render(
      <WizPricingTable>
        <Copy {...({ range: "1–200", price: "$12.00" } as object)} />
      </WizPricingTable>,
    );
    expect(screen.getAllByRole("cell")).toHaveLength(1);
  });
});

/** A ResizeObserver stand-in that records what it observes and lets a test fire it. */
function fakeResizeObserver() {
  const observed: Element[] = [];
  let fire: () => void = () => {};
  const RO = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class {
    constructor(cb: () => void) {
      fire = cb;
    }
    observe(el: Element) {
      observed.push(el);
    }
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  return {
    observed,
    fire: () => act(() => fire()),
    restore: () => (globalThis.ResizeObserver = RO),
  };
}

/** Make the box overflow: 450 px of table in a 200 px box. */
function overflow(root: HTMLElement) {
  Object.defineProperty(root, "scrollWidth", { configurable: true, value: 450 });
  Object.defineProperty(root, "clientWidth", { configurable: true, value: 200 });
}

describe("WizPricingTable scrolling", () => {
  it("observes the table too, so tiers that arrive later make it a focusable region", () => {
    const ro = fakeResizeObserver();
    try {
      const { rerender, container } = render(<WizPricingTable tiers={[]} />);
      const root = container.firstElementChild as HTMLElement;
      expect(screen.queryByRole("table")).toBeNull();
      rerender(<WizPricingTable>{tiers}</WizPricingTable>);
      const table = screen.getByRole("table");
      expect(ro.observed).toContain(table);
      overflow(root);
      ro.fire();
      expect(screen.getByRole("region", { name: "Volume pricing" })).toHaveAttribute(
        "tabindex",
        "0",
      );
    } finally {
      ro.restore();
    }
  });

  it("centres the active tier without animation, then scrolls to a new one", () => {
    const ro = fakeResizeObserver();
    const { matchMedia } = window;
    window.matchMedia = ((q: string) => ({ matches: false, media: q })) as typeof matchMedia;
    try {
      const six = (q: number) => (
        <WizPricingTable quantity={q}>
          {["1–24", "25–99", "100–199", "200–399", "400–799", "800+"].map((r) => (
            <WizPricingTier key={r} range={r} price="$1.00" />
          ))}
        </WizPricingTable>
      );
      const { rerender, container } = render(six(900));
      const root = container.firstElementChild as HTMLElement;
      // Each column is 75 px wide; the box shows 200 px of the 450 px table.
      root.getBoundingClientRect = () => ({ left: 0, width: 200 }) as DOMRect;
      const ths = () => [...root.querySelectorAll("th")] as HTMLElement[];
      ths().forEach((th, i) => {
        th.getBoundingClientRect = () => ({ left: i * 75, width: 75 }) as DOMRect;
      });
      let scrollLeft = 0;
      Object.defineProperty(root, "scrollLeft", {
        configurable: true,
        get: () => scrollLeft,
        set: (v: number) => (scrollLeft = v),
      });
      const scrollTo = vi.fn();
      root.scrollTo = scrollTo as unknown as typeof root.scrollTo;
      overflow(root);
      ro.fire();
      // 800+ is column 6: its middle is 412.5 px, so the box starts at 312.5 px (the browser clamps).
      expect(scrollLeft).toBe(312.5);
      expect(scrollTo).not.toHaveBeenCalled();

      rerender(six(30));
      expect(scrollTo).toHaveBeenCalledWith({ left: expect.any(Number), behavior: "smooth" });
    } finally {
      ro.restore();
      window.matchMedia = matchMedia;
    }
  });

  it("skips the animation when the user prefers reduced motion", () => {
    const ro = fakeResizeObserver();
    const { matchMedia } = window;
    window.matchMedia = ((q: string) => ({ matches: true, media: q })) as typeof matchMedia;
    try {
      const { rerender, container } = render(
        <WizPricingTable quantity={1}>{tiers}</WizPricingTable>,
      );
      const root = container.firstElementChild as HTMLElement;
      const scrollTo = vi.fn();
      root.scrollTo = scrollTo as unknown as typeof root.scrollTo;
      overflow(root);
      ro.fire();
      rerender(<WizPricingTable quantity={600}>{tiers}</WizPricingTable>);
      expect(scrollTo).not.toHaveBeenCalled();
    } finally {
      ro.restore();
      window.matchMedia = matchMedia;
    }
  });

  it("is a focusable, named region only when the table is wider than its container", () => {
    let observe: () => void = () => {};
    const RO = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(cb: () => void) {
        observe = cb;
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    try {
      render(<WizPricingTable>{tiers}</WizPricingTable>);
      expect(screen.queryByRole("region")).toBeNull();
      const root = screen.getByRole("table").parentElement!;
      Object.defineProperty(root, "scrollWidth", { configurable: true, value: 370 });
      Object.defineProperty(root, "clientWidth", { configurable: true, value: 240 });
      act(() => observe());
      const region = screen.getByRole("region", { name: "Volume pricing" });
      expect(region).toHaveAttribute("tabindex", "0");
    } finally {
      globalThis.ResizeObserver = RO;
    }
  });
});
