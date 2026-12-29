import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { WizMetricChip, WizMetricChipGroup } from "./WizMetricChip";

function Row() {
  const [active, setActive] = useState(0);
  return (
    <WizMetricChipGroup label="Sales metrics">
      {["Revenue", "Orders", "AOV"].map((l, i) => (
        <WizMetricChip
          key={l}
          label={l}
          value="1"
          change="+1%"
          active={i === active}
          onClick={() => setActive(i)}
        />
      ))}
    </WizMetricChipGroup>
  );
}

describe("WizMetricChip", () => {
  it("names the chip label, value and spoken change", () => {
    render(<WizMetricChip label="Booked revenue" value="₹16.56M" change="+12.4%" />);
    expect(
      screen.getByRole("button", { name: "Booked revenue, ₹16.56M, up 12.4%" }),
    ).toBeInTheDocument();
  });

  it("says down without the minus sign, and keeps neutral and warning as written", () => {
    const { rerender } = render(
      <WizMetricChip label="Orders" value="1,284" change="−3.2%" trend="down" />,
    );
    expect(screen.getByRole("button")).toHaveAccessibleName("Orders, 1,284, down 3.2%");
    rerender(
      <WizMetricChip label="Overdue" value="₹2.4M" change="18 overdue" trend="warning" />,
    );
    expect(screen.getByRole("button")).toHaveAccessibleName("Overdue, ₹2.4M, 18 overdue");
    rerender(
      <WizMetricChip label="AOV" value="₹1" change="+1%" changeLabel="up one percent" />,
    );
    expect(screen.getByRole("button")).toHaveAccessibleName("AOV, ₹1, up one percent");
  });

  it("is a pressed toggle on its own", () => {
    render(<WizMetricChip label="Revenue" value="1" active />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });

  it("is a tab in a group, with one Tab stop on the active chip", () => {
    render(<Row />);
    const list = screen.getByRole("tablist", { name: "Sales metrics" });
    const tabs = within(list).getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1]);
  });

  it("moves and selects with the arrow keys, Home and End", () => {
    render(<Row />);
    const [first] = screen.getAllByRole("tab");
    if (!first) throw new Error("no tabs");
    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getAllByRole("tab")[1]);
    expect(screen.getAllByRole("tab")[1]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    expect(screen.getAllByRole("tab")[2]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(screen.getAllByRole("tab")[0]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    expect(screen.getAllByRole("tab")[2]).toHaveAttribute("aria-selected", "true");
  });
});
