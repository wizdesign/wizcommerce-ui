import { render, screen } from "@testing-library/react";
import { WizFilterTabItem } from "./WizFilterTabItem";

describe("WizFilterTabItem", () => {
  it("is a tab whose name says how many filters are applied", () => {
    render(
      <div role="tablist">
        <WizFilterTabItem label="Category" count={3} selected />
      </div>,
    );
    const tab = screen.getByRole("tab", { name: "Category , 3 applied" });
    expect(tab).toHaveAttribute("aria-selected", "true");
  });
  it("hides the dot when nothing is applied", () => {
    const { container } = render(<WizFilterTabItem label="Price" count={0} />);
    expect(container.querySelector(".dot")).toBeNull();
  });
});
