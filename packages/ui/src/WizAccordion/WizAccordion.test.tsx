import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizAccordion } from "./WizAccordion";

describe("WizAccordion", () => {
  it("is a heading holding a button that controls a named region", () => {
    render(
      <WizAccordion title="Shipping address">
        <p>214 Market St</p>
      </WizAccordion>,
    );
    const heading = screen.getByRole("heading", { level: 3, name: "Shipping address" });
    const toggle = screen.getByRole("button", { name: "Shipping address" });
    expect(heading).toContainElement(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const region = screen.getByRole("region", { name: "Shipping address" });
    expect(toggle).toHaveAttribute("aria-controls", region.id);
    expect(region).toHaveTextContent("214 Market St");
  });

  it("toggles from the keyboard and hides collapsed content from the tab order", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(
      <WizAccordion title="Payment terms" onExpandedChange={onExpandedChange}>
        <a href="#terms">Terms</a>
      </WizAccordion>,
    );
    await user.tab();
    const toggle = screen.getByRole("button", { name: "Payment terms" });
    expect(toggle).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("link", { name: "Terms" })).toBeNull();
    await user.tab();
    expect(document.body).toHaveFocus();
    await user.keyboard("{Shift>}{Tab}{/Shift} ");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Terms" })).toBeVisible();
  });

  it("starts collapsed with defaultExpanded={false}", () => {
    render(
      <WizAccordion title="Notes" defaultExpanded={false}>
        <p>Leave at dock 3</p>
      </WizAccordion>,
    );
    expect(screen.getByRole("button", { name: "Notes" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByText("Leave at dock 3")).not.toBeVisible();
  });

  it("follows `expanded` when controlled", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(
      <WizAccordion title="Notes" expanded={false} onExpandedChange={onExpandedChange}>
        <p>Leave at dock 3</p>
      </WizAccordion>,
    );
    await user.click(screen.getByRole("button", { name: "Notes" }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Notes" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("reads the badge with the title and keeps the action a separate control", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onExpandedChange = vi.fn();
    render(
      <WizAccordion
        title="Shipping"
        badge={<span>Delivered</span>}
        action={{ label: "Edit shipping", onClick: onEdit }}
        onExpandedChange={onExpandedChange}
      />,
    );
    expect(screen.getByRole("button", { name: "Shipping Delivered" })).toBeInTheDocument();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Edit shipping" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Edit shipping" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onExpandedChange).not.toHaveBeenCalled();
  });

  it("shows the search only when expanded, beside the title on Web and under it on Mobile", async () => {
    const user = userEvent.setup();
    const search = <input type="search" aria-label="Search products" />;
    const { rerender } = render(<WizAccordion title="Products" search={search} />);
    const bar = screen.getByRole("heading").parentElement;
    expect(bar).toContainElement(screen.getByRole("searchbox"));
    rerender(<WizAccordion title="Products" search={search} device="mobile" />);
    expect(screen.getByRole("heading").parentElement).not.toContainElement(
      screen.getByRole("searchbox"),
    );
    await user.click(screen.getByRole("button", { name: "Products" }));
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it("takes a heading level and can drop the divider", () => {
    const { container } = render(
      <WizAccordion title="Last" headingLevel={2} divider={false} />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Last" })).toBeInTheDocument();
    expect(container.querySelector("hr")).toBeNull();
  });
});
