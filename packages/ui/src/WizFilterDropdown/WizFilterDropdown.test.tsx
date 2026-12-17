import { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizButton } from "../WizButton";
import { WizMenuItem } from "../WizMenuItem";
import { WizSearchBar } from "../WizSearchBar";
import { WizFilterDropdown } from "./WizFilterDropdown";
import { ChevronDownIcon } from "@wizdesign/icons";

const rows = [
  <WizMenuItem key="a" leading="checkbox">
    Under $50
  </WizMenuItem>,
  <WizMenuItem key="b" leading="checkbox">
    $50–$200
  </WizMenuItem>,
];

describe("WizFilterDropdown", () => {
  it("is a menu button that says whether it's open", () => {
    render(<WizFilterDropdown label="Price" open menu={<div role="menu" />} />);
    const button = screen.getByRole("button", { name: "Price" });
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("turns the chevron up when open", () => {
    const { container } = render(
      <WizFilterDropdown label="Price" trailingIcon={ChevronDownIcon} open />,
    );
    expect(container.querySelector('svg[data-icon="chevron-up"]')).toBeInTheDocument();
  });

  it("opens its rows in a menu named after the filter, and Escape closes it", async () => {
    const user = userEvent.setup();
    render(<WizFilterDropdown label="Price">{rows}</WizFilterDropdown>);
    const button = screen.getByRole("button", { name: "Price" });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    await user.click(button);
    const menu = screen.getByRole("menu", { name: "Price" });
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveAttribute("aria-controls", menu.id);
    await waitFor(() =>
      expect(screen.getByRole("menuitemcheckbox", { name: "Under $50" })).toHaveFocus(),
    );

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });

  it("closes on a click outside, and the trigger toggles it", async () => {
    const user = userEvent.setup();
    render(<WizFilterDropdown label="Price">{rows}</WizFilterDropdown>);
    const button = screen.getByRole("button", { name: "Price" });
    await user.click(button);
    await user.click(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    await user.click(button);
    await user.click(button);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("gives rows a close function, and focus returns to the trigger", async () => {
    const user = userEvent.setup();
    const pick = vi.fn();
    render(
      <WizFilterDropdown label="Sort">
        {(close) => (
          <WizMenuItem
            leading="radio"
            onClick={() => {
              pick();
              close();
            }}
          >
            Newest
          </WizMenuItem>
        )}
      </WizFilterDropdown>,
    );
    await user.click(screen.getByRole("button", { name: "Sort" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Newest" }));
    expect(pick).toHaveBeenCalled();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    // The picked row unmounts with the menu; focus goes back to the trigger.
    expect(screen.getByRole("button", { name: "Sort" })).toHaveFocus();
  });

  it("reports open changes when controlled, and leaves the state to the caller", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <WizFilterDropdown label="Price" open={false} onOpenChange={onOpenChange}>
        {rows}
      </WizFilterDropdown>,
    );
    await user.click(screen.getByRole("button", { name: "Price" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true, "trigger");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    rerender(
      <WizFilterDropdown label="Price" open onOpenChange={onOpenChange}>
        {rows}
      </WizFilterDropdown>,
    );
    await user.click(document.body);
    expect(onOpenChange).toHaveBeenLastCalledWith(false, "clickAway");
  });

  it("passes search and footer through to the menu", async () => {
    const user = userEvent.setup();
    render(
      <WizFilterDropdown
        label="Category"
        menuProps={{
          search: <WizSearchBar aria-label="Search categories" />,
          footer: <WizButton label="Apply" />,
        }}
      >
        {rows}
      </WizFilterDropdown>,
    );
    await user.click(screen.getByRole("button", { name: "Category" }));
    await waitFor(() =>
      expect(screen.getByRole("searchbox", { name: "Search categories" })).toHaveFocus(),
    );
    expect(screen.getByRole("button", { name: "Apply" })).toBeInTheDocument();
    // With a search or footer the popup is a dialog, and the trigger says so.
    expect(screen.getByRole("dialog", { name: "Category" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Category" })).toHaveAttribute(
      "aria-haspopup",
      "dialog",
    );
  });

  it("still forwards its ref and onClick", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    render(
      <WizFilterDropdown ref={ref} label="Price" onClick={onClick}>
        {rows}
      </WizFilterDropdown>,
    );
    expect(ref.current).toBe(screen.getByRole("button", { name: "Price" }));
    await user.click(ref.current!);
    expect(onClick).toHaveBeenCalled();
    // preventDefault in onClick keeps the menu shut.
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});
