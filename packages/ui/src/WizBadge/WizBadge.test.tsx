import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizBadge } from "./WizBadge";

describe("WizBadge", () => {
  it("is plain text, not a control, with decorative marks", () => {
    const { container } = render(<WizBadge label="Delivered" type="outlined" showInfoIcon />);
    const badge = container.firstChild as HTMLElement;
    expect(badge).toHaveTextContent("Delivered");
    expect(badge).not.toHaveAttribute("tabindex");
    expect(badge.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(badge.querySelector(".wiz-badge-dot")).toHaveAttribute("aria-hidden", "true");
  });
  it("has no dot on the filled type", () => {
    const { container } = render(<WizBadge label="Paid" type="filled" />);
    expect(container.querySelector(".wiz-badge-dot")).toBeNull();
  });
  it("becomes the focusable anchor of its info tooltip", async () => {
    const user = userEvent.setup();
    render(<WizBadge label="Partially paid" infoTooltip="$400 received" />);
    await user.tab();
    const tip = await screen.findByRole("tooltip");
    expect(tip).toHaveTextContent("$400 received");
    expect(document.activeElement).toHaveAccessibleDescription("$400 received");
    expect(document.activeElement).toHaveTextContent("Partially paid");
  });
});
