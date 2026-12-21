import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizQuantityStepper } from "./WizQuantityStepper";

describe("WizQuantityStepper", () => {
  it("starts as Add; the first tap adds the minimum and focus stays on +", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <WizQuantityStepper productName="Sofa set" min={12} onValueChange={onValueChange} />,
    );
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();

    const add = screen.getByRole("button", { name: "Add Sofa set" });
    await user.click(add);
    expect(onValueChange).toHaveBeenLastCalledWith(12);
    expect(screen.getByRole("spinbutton", { name: "Quantity of Sofa set" })).toHaveAttribute(
      "aria-valuenow",
      "12",
    );
    const plus = screen.getByRole("button", { name: "Increase quantity of Sofa set" });
    expect(plus).toBe(add);
    expect(plus).toHaveFocus();
  });

  it("steps by `step`, and − at the minimum removes the line and focuses Add", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <WizQuantityStepper
        productName="Sofa set"
        defaultValue={12}
        min={12}
        step={12}
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Increase quantity of Sofa set" }));
    expect(onValueChange).toHaveBeenLastCalledWith(24);
    await user.click(screen.getByRole("button", { name: "Decrease quantity of Sofa set" }));
    expect(onValueChange).toHaveBeenLastCalledWith(12);

    await user.click(screen.getByRole("button", { name: "Remove Sofa set" }));
    expect(onValueChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByRole("button", { name: "Add Sofa set" })).toHaveFocus();
  });

  it("is a spinbutton: Up / Down step, Home goes to the minimum, End to max", async () => {
    const user = userEvent.setup();
    render(<WizQuantityStepper productName="Lamp" defaultValue={5} min={2} step={2} max={9} />);
    const spin = screen.getByRole("spinbutton");
    expect(spin).toHaveAttribute("aria-valuemin", "2");
    expect(spin).toHaveAttribute("aria-valuemax", "9");
    spin.focus();
    await user.keyboard("{ArrowUp}");
    expect(spin).toHaveAttribute("aria-valuenow", "7");
    await user.keyboard("{ArrowUp}");
    expect(spin).toHaveAttribute("aria-valuenow", "9"); // capped at max
    expect(screen.getByRole("button", { name: "Increase quantity of Lamp" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await user.keyboard("{Home}");
    expect(spin).toHaveAttribute("aria-valuenow", "2");
    await user.keyboard("{ArrowDown}");
    expect(spin).toHaveAttribute("aria-valuenow", "2"); // never below the minimum
    await user.keyboard("{End}");
    expect(spin).toHaveAttribute("aria-valuenow", "9");
  });

  it("announces the quantity the person sets, not the first one", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <WizQuantityStepper productName="Sofa set" defaultValue={1200} />,
    );
    const live = container.querySelector('[aria-live="polite"]')!;
    expect(live).toBeEmptyDOMElement();
    expect(screen.getByRole("spinbutton")).toHaveTextContent("1,200");
    await user.click(screen.getByRole("button", { name: "Increase quantity of Sofa set" }));
    expect(live).toHaveTextContent("Sofa set, 1,201");
  });

  it("is controlled when given a value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <WizQuantityStepper productName="Sofa set" value={3} onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole("button", { name: "Increase quantity of Sofa set" }));
    expect(onValueChange).toHaveBeenCalledWith(4);
    expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "3");
  });

  it("read-only shows the quantity without controls", () => {
    render(<WizQuantityStepper productName="Sofa set" value={24} readOnly />);
    expect(screen.getByRole("group", { name: "Quantity of Sofa set: 24" })).toHaveTextContent(
      "QTY24",
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("keeps focus on + when it reaches max, and ignores further presses", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <WizQuantityStepper
        productName="Lamp"
        defaultValue={2}
        max={3}
        onValueChange={onValueChange}
      />,
    );
    const plus = screen.getByRole("button", { name: "Increase quantity of Lamp" });
    await user.click(plus);
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(plus).toHaveAttribute("aria-disabled", "true");
    expect(plus).not.toBeDisabled();
    expect(plus).toHaveFocus();
    await user.click(plus);
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-valuenow", "3");
  });
});
