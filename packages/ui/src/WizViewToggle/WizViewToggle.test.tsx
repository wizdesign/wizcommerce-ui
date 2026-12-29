import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LayoutGridIcon } from "@wizdesign/icons/LayoutGridIcon";
import { ListViewIcon } from "@wizdesign/icons/ListViewIcon";
import { WizViewToggle } from "./WizViewToggle";

const views = [
  { value: "grid", label: "Grid view", icon: LayoutGridIcon },
  { value: "list", label: "List view", icon: ListViewIcon },
];

describe("WizViewToggle", () => {
  it("is a named group of pressed/unpressed buttons, not tabs", () => {
    render(<WizViewToggle aria-label="View" items={views} />);
    expect(screen.getByRole("group", { name: "View" })).toBeInTheDocument();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Grid view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "List view" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("Tab reaches every item and Space presses it", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<WizViewToggle aria-label="View" items={views} onValueChange={onValueChange} />);
    await user.tab();
    expect(screen.getByRole("button", { name: "Grid view" })).toHaveFocus();
    await user.tab();
    const list = screen.getByRole("button", { name: "List view" });
    expect(list).toHaveFocus();
    await user.keyboard(" ");
    expect(onValueChange).toHaveBeenCalledWith("list");
    expect(list).toHaveAttribute("aria-pressed", "true");
    expect(list).toHaveFocus();
  });

  it("does not report a press on the item that is already pressed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<WizViewToggle aria-label="View" items={views} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button", { name: "Grid view" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("is controlled when given a value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <WizViewToggle
        aria-label="Order status"
        type="text"
        items={["All", "Open", "Closed"].map((l) => ({ value: l, label: l }))}
        value="Open"
        onValueChange={onValueChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Closed" }));
    expect(onValueChange).toHaveBeenCalledWith("Closed");
    expect(screen.getByRole("button", { name: "Open" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("shows a count badge, read as new items", () => {
    render(
      <WizViewToggle
        aria-label="Order status"
        type="text"
        items={[
          { value: "all", label: "All" },
          { value: "open", label: "Open", count: "3", notification: "red" },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: "Open , 3 new" })).toBeInTheDocument();
  });
});
