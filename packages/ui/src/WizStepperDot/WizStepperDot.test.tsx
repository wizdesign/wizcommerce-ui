import { render } from "@testing-library/react";
import { WizStepperDot } from "./WizStepperDot";

describe("WizStepperDot", () => {
  it("is decorative", () => {
    const { container } = render(<WizStepperDot state="completed" />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("draws lost as a filled dot with an ×, still decorative", () => {
    const { container } = render(<WizStepperDot state="lost" color="brand" />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll("svg")).toHaveLength(1);
    expect(container.querySelector("i")).toBeNull();
  });
});
