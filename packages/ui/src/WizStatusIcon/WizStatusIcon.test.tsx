import { render, screen } from "@testing-library/react";
import { WizStatusIcon } from "./WizStatusIcon";

describe("WizStatusIcon", () => {
  it("is hidden when a visible label carries the state", () => {
    const { container } = render(<WizStatusIcon state="error" />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });
  it("is a named image without a visible label", () => {
    render(<WizStatusIcon state="error" label="Sync failed" />);
    expect(screen.getByRole("img", { name: "Sync failed" })).toBeInTheDocument();
  });
});
