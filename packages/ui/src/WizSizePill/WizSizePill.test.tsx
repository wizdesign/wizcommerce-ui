import { render, screen } from "@testing-library/react";
import { WizSizePill } from "./WizSizePill";

describe("WizSizePill", () => {
  it("is a radio with a spoken size name", () => {
    render(<WizSizePill label="8′ × 10′" aria-label="8 by 10 feet" selected />);
    expect(screen.getByRole("radio", { name: "8 by 10 feet" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });
  it("says sold out and is aria-disabled when unavailable", () => {
    render(<WizSizePill label="9′ × 12′" aria-label="9 by 12 feet" unavailable />);
    expect(screen.getByRole("radio", { name: "9 by 12 feet, sold out" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });
});
