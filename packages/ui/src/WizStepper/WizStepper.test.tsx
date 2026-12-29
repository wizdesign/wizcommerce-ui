import { render, screen, within } from "@testing-library/react";
import { WizStepper } from "./WizStepper";

const steps = ["Details", "Instructions", "Review", "Preview"];

describe("WizStepper", () => {
  it("is a list named for the flow and the current step", () => {
    render(<WizStepper label="Checkout" steps={steps} current={2} />);
    const list = screen.getByRole("list", { name: "Checkout, step 2 of 4: Instructions" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(4);
    // Explicit, so Safari keeps the list (and its name) despite list-style: none.
    expect(list).toHaveAttribute("role", "list");
  });

  it("marks only the current step with aria-current=step", () => {
    render(<WizStepper label="Checkout" steps={steps} current={3} />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.getAttribute("aria-current"))).toEqual([
      null,
      null,
      "step",
      null,
    ]);
  });

  it("says 'completed' on done steps only, and has nothing to tab to", () => {
    const { container } = render(<WizStepper label="Checkout" steps={steps} current={3} />);
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Details, completed");
    expect(items[1]).toHaveTextContent("Instructions, completed");
    expect(items[2]).toHaveTextContent(/^Review$/);
    expect(items[3]).toHaveTextContent(/^Preview$/);
    expect(container.querySelectorAll("button, a, [tabindex]")).toHaveLength(0);
  });

  it("puts a divider between steps, never after the last", () => {
    const { container } = render(<WizStepper label="Checkout" steps={steps} current={1} />);
    expect(container.querySelectorAll("hr")).toHaveLength(3);
    expect(screen.getAllByRole("listitem")[3]!.querySelector("hr")).toBeNull();
  });

  it("clamps an out-of-range current step", () => {
    const { rerender } = render(<WizStepper label="Setup" steps={steps} current={9} />);
    expect(
      screen.getByRole("list", { name: "Setup, step 4 of 4: Preview" }),
    ).toBeInTheDocument();
    rerender(<WizStepper label="Setup" steps={steps} current={0} />);
    expect(
      screen.getByRole("list", { name: "Setup, step 1 of 4: Details" }),
    ).toBeInTheDocument();
  });

  it("lets the caller override the accessible name", () => {
    render(<WizStepper label="Checkout" steps={steps} current={1} aria-label="Order steps" />);
    expect(screen.getByRole("list", { name: "Order steps" })).toBeInTheDocument();
  });
});
