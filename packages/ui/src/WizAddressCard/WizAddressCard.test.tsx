import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WizAddressCard } from "./WizAddressCard";

const ADDRESS = "Brass House Traders\n14, 2nd Cross, Indiranagar\nBengaluru, Karnataka 560038";

describe("WizAddressCard", () => {
  it("is a group named by its heading, with the contact lines in an <address>", () => {
    render(
      <WizAddressCard
        title="Customer details"
        name="Riya Sharma"
        role="Head of purchasing"
        email="riya@brasshouse.in"
        phone="+91 98765 43210"
      />,
    );
    const heading = screen.getByRole("heading", { level: 3, name: "Customer details" });
    expect(screen.getByRole("group", { name: "Customer details" })).toContainElement(heading);
    const details = document.querySelector("address")!;
    expect(details.textContent).toBe("Head of purchasingriya@brasshouse.in+91 98765 43210");
    expect(screen.getByRole("link", { name: "riya@brasshouse.in" }).getAttribute("href")).toBe(
      "mailto:riya@brasshouse.in",
    );
    expect(screen.getByRole("link", { name: "+91 98765 43210" }).getAttribute("href")).toBe(
      "tel:+919876543210",
    );
  });

  it("shows only the address and phone for type=address, as one text block", () => {
    render(
      <WizAddressCard
        type="address"
        title="Billing address"
        name="Riya Sharma"
        role="Head of purchasing"
        email="riya@brasshouse.in"
        address={ADDRESS}
        phone="+91 98765 43210"
        links={false}
      />,
    );
    expect(screen.queryByText("Head of purchasing")).toBeNull();
    expect(screen.queryByText("riya@brasshouse.in")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText(/Brass House Traders/).textContent).toBe(ADDRESS);
  });

  it("names the edit button after the card it edits", () => {
    const onEdit = vi.fn();
    render(
      <WizAddressCard
        type="address"
        title="Billing address"
        name="Riya Sharma"
        address={ADDRESS}
        onEdit={onEdit}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Edit billing address" }));
    expect(onEdit).toHaveBeenCalledOnce();
  });

  it("has no edit button without onEdit", () => {
    render(<WizAddressCard title="Billing address" name="Riya Sharma" />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("uses aria-label when there's no title, and names edit after the person", () => {
    render(<WizAddressCard aria-label="Customer" name="Riya Sharma" onEdit={() => {}} />);
    expect(screen.queryByRole("heading")).toBeNull();
    expect(screen.getByRole("group", { name: "Customer" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Edit Riya Sharma" })).toBeTruthy();
  });

  it("keeps a phone extension out of the dialled number", () => {
    const { rerender } = render(
      <WizAddressCard name="Riya Sharma" phone="+1 (212) 555-0100 ext. 12" />,
    );
    expect(
      screen.getByRole("link", { name: "+1 (212) 555-0100 ext. 12" }).getAttribute("href"),
    ).toBe("tel:+12125550100;ext=12");
    rerender(<WizAddressCard name="Riya Sharma" phone="212 555 0100 x7" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("tel:2125550100;ext=7");
  });

  it("keeps acronyms in the edit button's name", () => {
    const { rerender } = render(
      <WizAddressCard title="VIP contact" name="Riya Sharma" onEdit={() => {}} />,
    );
    expect(screen.getByRole("button", { name: "Edit VIP contact" })).toBeTruthy();
    rerender(<WizAddressCard title="PO address" name="Riya Sharma" onEdit={() => {}} />);
    expect(screen.getByRole("button", { name: "Edit PO address" })).toBeTruthy();
  });
});
