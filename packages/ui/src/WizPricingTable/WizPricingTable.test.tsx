import { act, render, screen, within } from "@testing-library/react";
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

  it("ignores children that are not tiers, and renders no table without tiers", () => {
    render(
      <WizPricingTable>
        {"text"}
        <span>not a tier</span>
      </WizPricingTable>,
    );
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.queryByText("not a tier")).toBeNull();
  });
});

describe("WizPricingTable scrolling", () => {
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
