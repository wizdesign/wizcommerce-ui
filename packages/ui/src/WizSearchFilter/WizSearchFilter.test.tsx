import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizMenuItem } from "../WizMenuItem";
import { WizSearchFilter } from "./WizSearchFilter";

const rows = [
  <WizMenuItem key="s" leading="checkbox">
    Status
  </WizMenuItem>,
  <WizMenuItem key="o" leading="checkbox">
    Owner
  </WizMenuItem>,
];

describe("WizSearchFilter", () => {
  it("is a search landmark: the search box first, then the filter menu button", async () => {
    const user = userEvent.setup();
    render(<WizSearchFilter placeholder="Search orders">{rows}</WizSearchFilter>);
    expect(screen.getAllByRole("search")).toHaveLength(1);
    const button = screen.getByRole("button", { name: "Filter columns" });
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    expect(button).toHaveAttribute("aria-expanded", "false");
    await user.tab();
    expect(screen.getByRole("searchbox", { name: "Search orders" })).toHaveFocus();
    await user.tab();
    expect(button).toHaveFocus();
  });

  it("reports the query as the person types and on Enter", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onSearch = vi.fn();
    render(<WizSearchFilter onValueChange={onValueChange} onSearch={onSearch} />);
    await user.type(screen.getByRole("searchbox"), "chair{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("chair");
    expect(onSearch).toHaveBeenCalledWith("chair");
  });

  it("opens the filter menu and returns focus to the button on Escape", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<WizSearchFilter onOpenChange={onOpenChange}>{rows}</WizSearchFilter>);
    const button = screen.getByRole("button", { name: "Filter columns" });
    await user.click(button);
    const menu = screen.getByRole("menu", { name: "Filter columns" });
    expect(button).toHaveAttribute("aria-controls", menu.id);
    expect(onOpenChange).toHaveBeenLastCalledWith(true, "trigger");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    expect(button).toHaveFocus();
  });

  it("names the button with the number of filters applied", () => {
    const { container } = render(<WizSearchFilter filtersApplied={2}>{rows}</WizSearchFilter>);
    expect(
      screen.getByRole("button", { name: "Filter columns, 2 applied" }),
    ).toBeInTheDocument();
    expect(container.querySelector(".applied")).toHaveAttribute("aria-hidden");
  });

  it("builds the applied name from filterLabel", () => {
    render(<WizSearchFilter filterLabel="Sort" filtersApplied={1} />);
    expect(screen.getByRole("button", { name: "Sort, 1 applied" })).toBeInTheDocument();
  });

  it("is a plain button without rows", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<WizSearchFilter filterLabel="Sort" filterButtonProps={{ onClick }} />);
    const button = screen.getByRole("button", { name: "Sort" });
    expect(button).not.toHaveAttribute("aria-haspopup");
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
