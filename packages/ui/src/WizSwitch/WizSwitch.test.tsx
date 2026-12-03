import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizSwitch } from "./WizSwitch";

describe("WizSwitch", () => {
  it("is a named switch that Space toggles", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<WizSwitch aria-label="Email the customer" onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole("switch", { name: "Email the customer" });
    await user.tab();
    expect(sw).toHaveFocus();
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(sw).toBeChecked();
  });
});
