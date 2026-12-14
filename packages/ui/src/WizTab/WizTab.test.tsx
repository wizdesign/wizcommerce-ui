import { render, screen } from "@testing-library/react";
import { WizTab } from "./WizTab";
import { LayoutGridIcon } from "@wizdesign/icons";

describe("WizTab", () => {
  it("is a tab; only the selected one is in the Tab order; badges are read in the name", () => {
    render(
      <div role="tablist" aria-label="Documents">
        <WizTab label="Quotes" selected notification="red" count="3" />
        <WizTab label="Orders" />
      </div>,
    );
    const quotes = screen.getByRole("tab", { name: "Quotes , 3 new" });
    expect(quotes).toHaveAttribute("aria-selected", "true");
    expect(quotes).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("tab", { name: "Orders" })).toHaveAttribute("tabindex", "-1");
  });
  it("names icon-only segments", () => {
    render(<WizTab variant="segment-icon" label="Grid view" icon={LayoutGridIcon} />);
    expect(screen.getByRole("tab", { name: "Grid view" })).toBeInTheDocument();
  });
});
