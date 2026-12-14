import { render, screen } from "@testing-library/react";
import { WizFilterDropdown } from "./WizFilterDropdown";
import { ChevronDownIcon } from "@wiz-design/icons";

describe("WizFilterDropdown", () => {
  it("is a menu button that says whether it's open", () => {
    render(<WizFilterDropdown label="Price" open menu={<div role="menu" />} />);
    const button = screen.getByRole("button", { name: "Price" });
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });
  it("turns the chevron up when open", () => {
    const { container } = render(
      <WizFilterDropdown label="Price" trailingIcon={ChevronDownIcon} open />,
    );
    expect(container.querySelector('svg[data-icon="chevron-up"]')).toBeInTheDocument();
  });
});
