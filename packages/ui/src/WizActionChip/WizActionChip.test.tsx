import { render, screen } from "@testing-library/react";
import { WizActionChip } from "./WizActionChip";

describe("WizActionChip", () => {
  it("is a button named by its label that says when its panel is open", () => {
    render(<WizActionChip action="variants" selected />);
    expect(screen.getByRole("button", { name: "3 variants" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });
  it("names the icon-only chip with its label", () => {
    render(<WizActionChip action="add-note" iconOnly />);
    expect(screen.getByRole("button", { name: "Add note" })).toBeInTheDocument();
  });
});
