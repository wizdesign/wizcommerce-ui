import { render } from "@testing-library/react";
import { WizDivider } from "./WizDivider";

describe("WizDivider", () => {
  it("is hidden from assistive tech by default", () => {
    const { container } = render(<WizDivider />);
    expect(container.querySelector("hr")).toHaveAttribute("aria-hidden", "true");
  });
  it("is a vertical separator when it marks a real break", () => {
    const { getByRole } = render(<WizDivider decorative={false} orientation="vertical" />);
    expect(getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  });
});
