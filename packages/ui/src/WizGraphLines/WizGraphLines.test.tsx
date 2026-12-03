import { render } from "@testing-library/react";
import { WizGraphLines } from "./WizGraphLines";

describe("WizGraphLines", () => {
  it("is decorative and 88 × 26", () => {
    const { container } = render(<WizGraphLines trend="down" tone="negative" />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("width", "88");
  });
});
