import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizModeSwitch } from "./WizModeSwitch";

describe("WizModeSwitch", () => {
  it("is a switch named Select mode; Space flips it", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<WizModeSwitch onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole("switch", { name: "Select mode" });
    expect(sw).toHaveAttribute("aria-checked", "false");
    await user.tab();
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
