import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizButton } from "./WizButton";
import { PlusIcon } from "@wiz-design/icons";

describe("WizButton", () => {
  it("is a native button named by its label; Enter and Space activate it", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<WizButton label="Place order" onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Place order" });
    expect(button).toHaveAttribute("type", "button");
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });
  it("is busy while loading, keeps its name and ignores clicks", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<WizButton label="Place order" loading onClick={onClick} />);
    const button = screen.getByRole("button", { name: "Place order" });
    expect(button).toHaveAttribute("aria-busy", "true");
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
  it("names an icon-only button with aria-label and hides the icon", () => {
    render(<WizButton iconOnly iconLeft={PlusIcon} aria-label="Add product" />);
    const button = screen.getByRole("button", { name: "Add product" });
    expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
  it("shows Figma's default plus icon when icon-only has no icon", () => {
    render(<WizButton variant="wizpilot" iconOnly aria-label="Add with WizPilot" />);
    const button = screen.getByRole("button", { name: "Add with WizPilot" });
    expect(button.querySelector('svg[data-icon="plus"]')).toBeInTheDocument();
  });
  it("uses the fixed WizPilot labels", () => {
    render(<WizButton variant="wizpilot-ask" />);
    expect(screen.getByRole("button", { name: "Ask WizPilot" })).toBeInTheDocument();
  });
  it("can be disabled", () => {
    render(<WizButton label="Save" disabled />);
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });
});
