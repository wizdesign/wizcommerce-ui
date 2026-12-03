import { render, screen } from "@testing-library/react";
import { WizProgressBar } from "./WizProgressBar";

describe("WizProgressBar", () => {
  it("exposes its value and name", () => {
    render(<WizProgressBar value={64.4} aria-label="Importing products" />);
    const bar = screen.getByRole("progressbar", { name: "Importing products" });
    expect(bar).toHaveAttribute("aria-valuenow", "64");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });
  it("clamps out-of-range values", () => {
    render(<WizProgressBar value={140} aria-label="Done" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });
});
