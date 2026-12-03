import { render, screen } from "@testing-library/react";
import { WizNavIconButton } from "./WizNavIconButton";

describe("WizNavIconButton", () => {
  it("is a named button that reports when it's on", () => {
    render(<WizNavIconButton icon="heart" aria-label="Wishlist" active />);
    expect(screen.getByRole("button", { name: "Wishlist" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
