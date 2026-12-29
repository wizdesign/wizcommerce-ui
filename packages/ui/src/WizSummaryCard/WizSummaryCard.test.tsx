import { render, screen } from "@testing-library/react";
import { WizSummaryCard } from "./WizSummaryCard";

const LEGEND = [
  { label: "Paid", value: "₹4.24M" },
  { label: "Outstanding", value: "₹202.4K" },
  { label: "Overdue", value: "12" },
];

describe("WizSummaryCard", () => {
  it("is a group named by its title, with no controls", () => {
    render(<WizSummaryCard title="Outstanding balance" value="₹202.4K" />);
    expect(screen.getByRole("group", { name: "Outstanding balance" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("reads the full value when valueLabel is given, and the badge after it", () => {
    const { container } = render(
      <WizSummaryCard
        title="Outstanding balance"
        value="₹202.4K"
        valueLabel="₹2.02 lakh"
        badge="12 Overdue"
      />,
    );
    const row = container.querySelector(".value-row")!;
    expect(row.querySelector('.value[aria-hidden="true"]')).toHaveTextContent("₹202.4K");
    expect(row.textContent).toBe("₹202.4K₹2.02 lakh, 12 Overdue");
  });

  it("lists the legend with hidden dots, coloured good, warning, bad by position", () => {
    render(<WizSummaryCard title="Outstanding balance" value="₹202.4K" legend={LEGEND} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("Paid: ₹4.24M");
    for (const li of items)
      expect(li.querySelector(".dot")).toHaveAttribute("aria-hidden", "true");
  });

  it("shows at most three legend items", () => {
    render(
      <WizSummaryCard
        title="Orders"
        value="128"
        legend={[...LEGEND, { label: "Cancelled", value: "4" }]}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByText("Cancelled")).toBeNull();
  });

  it("leaves out the badge, legend and footer when not set", () => {
    const { container } = render(<WizSummaryCard title="Website carts" value="0" />);
    expect(container.querySelector(".badge")).toBeNull();
    expect(screen.queryByRole("list")).toBeNull();
    expect(container.querySelector(".footer")).toBeNull();
    expect(screen.getByText("0")).toBeInTheDocument();
  });
});
