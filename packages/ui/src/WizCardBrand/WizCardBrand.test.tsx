import { render, screen } from "@testing-library/react";
import { WizCardBrand } from "./WizCardBrand";

describe("WizCardBrand", () => {
  it("names the network in the logo's alt text", () => {
    render(<WizCardBrand brand="mastercard" />);
    expect(screen.getByRole("img", { name: "Mastercard" })).toBeInTheDocument();
  });
  it("shows other networks as text", () => {
    render(<WizCardBrand brand="other" label="JCB" />);
    expect(screen.getByText("JCB")).toBeInTheDocument();
  });
});
