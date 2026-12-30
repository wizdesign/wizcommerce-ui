import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizAgentStatusBanner } from "./WizAgentStatusBanner";

describe("WizAgentStatusBanner", () => {
  it("is a polite status region with the title and body", () => {
    render(<WizAgentStatusBanner title="Agent paused" body="Sending resumes at 9:00." />);
    const banner = screen.getByRole("status");
    expect(banner).toHaveTextContent("Agent paused");
    expect(banner).toHaveTextContent("Sending resumes at 9:00.");
  });

  it("can be an alert when it appears because something just failed", () => {
    render(<WizAgentStatusBanner state="error" role="alert" title="Agent disabled" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Agent disabled");
  });

  it("isn't focusable itself; only the action is in the tab order", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <WizAgentStatusBanner
        state="error"
        title="Agent disabled"
        action={{ label: "Turn on agent", onClick }}
      />,
    );
    expect(screen.getByRole("status")).not.toHaveAttribute("tabindex");
    await user.tab();
    const button = screen.getByRole("button", { name: "Turn on agent" });
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("hides the status mark from screen readers, and drops it when icon is false", () => {
    const { container, rerender } = render(
      <WizAgentStatusBanner state="warning" title="Agent paused" />,
    );
    expect(container.querySelector(".mark")).toHaveAttribute("aria-hidden");
    rerender(<WizAgentStatusBanner state="warning" title="Agent paused" icon={false} />);
    expect(container.querySelector(".mark")).toBeNull();
  });

  it("leaves the body out when it isn't set", () => {
    const { container } = render(<WizAgentStatusBanner title="Agent is managing this" />);
    expect(container.querySelector(".body")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
