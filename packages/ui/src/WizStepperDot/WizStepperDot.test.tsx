import { render } from "@testing-library/react";
import { WizStepperDot } from "./WizStepperDot";

describe("WizStepperDot", () => {
  it("is decorative", () => {
    const { container } = render(<WizStepperDot state="completed" />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
