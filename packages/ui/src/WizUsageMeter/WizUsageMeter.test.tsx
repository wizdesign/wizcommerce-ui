import { render, screen } from "@testing-library/react";
import { WizUsageMeter } from "./WizUsageMeter";

describe("WizUsageMeter", () => {
  it("is a meter that reads used, plan, state and cap in words", () => {
    render(<WizUsageMeter aria-label="WizPilot credits" used={6480} plan={6000} cap={7200} />);
    const meter = screen.getByRole("meter", { name: "WizPilot credits" });
    expect(meter).toHaveAttribute("aria-valuemax", "7200");
    expect(meter).toHaveAttribute(
      "aria-valuetext",
      "6,480 of 6,000 plan credits used. Over plan. Cap 7,200.",
    );
    expect(screen.getByText("Over plan")).toBeInTheDocument();
  });
  it("shows no state word while on track, and Paused when paused", () => {
    const { rerender } = render(<WizUsageMeter used={100} plan={6000} cap={7200} />);
    expect(screen.queryByText("Over plan")).not.toBeInTheDocument();
    rerender(<WizUsageMeter used={7200} plan={6000} cap={7200} paused />);
    expect(screen.getByText("Paused")).toBeInTheDocument();
  });
});
