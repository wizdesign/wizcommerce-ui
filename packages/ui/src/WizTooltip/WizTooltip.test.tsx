import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizTooltip } from "./WizTooltip";

describe("WizTooltip", () => {
  it("opens on keyboard focus, describes its anchor and closes on Escape", async () => {
    const user = userEvent.setup();
    render(
      <WizTooltip text="Tax is calculated at checkout" delay={0}>
        <button type="button">Tax</button>
      </WizTooltip>,
    );
    await user.tab();
    const tip = await screen.findByRole("tooltip");
    expect(tip).toHaveTextContent("Tax is calculated at checkout");
    expect(screen.getByRole("button", { name: "Tax" })).toHaveAccessibleDescription(
      "Tax is calculated at checkout",
    );
    await user.keyboard("{Escape}");
    await vi.waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
  });
  it("names an icon-only anchor when asLabel is set, without repeating it as a description", () => {
    render(
      <WizTooltip text="More info" asLabel>
        <button type="button">i</button>
      </WizTooltip>,
    );
    const button = screen.getByRole("button", { name: "More info" });
    expect(button).not.toHaveAttribute("aria-describedby");
  });
});
