import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WizPaymentMethod } from "./WizPaymentMethod";

describe("WizPaymentMethod", () => {
  it("is a radio named by the network and the last four", () => {
    render(<WizPaymentMethod last4="0940" brand="visa" name="pay" checked />);
    const radio = screen.getByRole("radio", { name: "Visa ending in 0940" });
    expect((radio as HTMLInputElement).checked).toBe(true);
    expect((radio as HTMLInputElement).value).toBe("0940");
    // The visible text and logo don't repeat the name.
    expect(screen.getByText("Ending in 0940").getAttribute("aria-hidden")).toBe("true");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("uses brandLabel for other networks", () => {
    render(<WizPaymentMethod last4="1007" brand="other" brandLabel="AMEX" name="pay" />);
    expect(screen.getByRole("radio", { name: "AMEX ending in 1007" })).toBeTruthy();
  });

  it("calls onChange when the row is clicked", () => {
    const onChange = vi.fn();
    render(<WizPaymentMethod last4="5521" brand="mastercard" name="pay" onChange={onChange} />);
    fireEvent.click(screen.getByText("Ending in 5521"));
    expect(onChange).toHaveBeenCalledOnce();
  });

  it("is a read-only row without a name", () => {
    const { container } = render(<WizPaymentMethod last4="0940" brand="visa" />);
    expect(screen.queryByRole("radio")).toBeNull();
    expect(container.querySelector("label")).toBeNull();
    expect(screen.getByText("Visa ending in 0940")).toBeTruthy();
  });

  it("marks the selected row for styling", () => {
    const { container } = render(
      <WizPaymentMethod last4="0940" brand="visa" name="pay" checked />,
    );
    expect(container.firstElementChild!.hasAttribute("data-checked")).toBe(true);
  });
});
