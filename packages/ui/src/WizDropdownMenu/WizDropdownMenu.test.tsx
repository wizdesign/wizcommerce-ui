import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { WizButton } from "../WizButton";
import { WizMenuItem } from "../WizMenuItem";
import { WizSearchBar } from "../WizSearchBar";
import { WizDropdownMenu } from "./WizDropdownMenu";
import type { WizDropdownMenuProps } from "./WizDropdownMenu.types";

type Extra = Partial<Omit<WizDropdownMenuProps, "open" | "anchorEl" | "onClose">>;

function Harness({ onClose, ...menu }: Extra & { onClose?: (r: string) => void }) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  return (
    <>
      <button
        ref={setAnchor}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        Actions
      </button>
      <button type="button">Outside</button>
      <WizDropdownMenu
        label="Line actions"
        {...menu}
        open={open}
        anchorEl={anchor}
        onClose={(reason) => {
          onClose?.(reason);
          setOpen(false);
        }}
      >
        {menu.children ?? [
          <WizMenuItem key="a">Add note</WizMenuItem>,
          <WizMenuItem key="b">Duplicate line item</WizMenuItem>,
          <WizMenuItem key="c" tone="destructive">
            Remove from cart
          </WizMenuItem>,
        ]}
      </WizDropdownMenu>
    </>
  );
}

const openMenu = async (props: Parameters<typeof Harness>[0] = {}) => {
  const user = userEvent.setup();
  render(<Harness {...props} />);
  await user.click(screen.getByRole("button", { name: "Actions" }));
  return user;
};

describe("WizDropdownMenu", () => {
  it("opens as a named menu and focuses the first row", async () => {
    await openMenu();
    const menu = screen.getByRole("menu", { name: "Line actions" });
    expect(menu).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Add note" })).toHaveFocus(),
    );
  });

  it("arrow keys move between rows", async () => {
    const user = await openMenu();
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Add note" })).toHaveFocus(),
    );
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Duplicate line item" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("menuitem", { name: "Add note" })).toHaveFocus();
  });

  it("Escape closes and returns focus to the trigger", async () => {
    const onClose = vi.fn();
    const user = await openMenu({ onClose });
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Add note" })).toHaveFocus(),
    );
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledWith("escapeKeyDown");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Actions" })).toHaveFocus();
  });

  it("Tab from a row closes the menu", async () => {
    const onClose = vi.fn();
    const user = await openMenu({ onClose });
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Add note" })).toHaveFocus(),
    );
    await user.tab();
    expect(onClose).toHaveBeenCalledWith("tabKeyDown");
  });

  it("a click outside closes; a click on the trigger is left to the trigger", async () => {
    const onClose = vi.fn();
    const user = await openMenu({ onClose });
    await user.click(screen.getByRole("button", { name: "Actions" }));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument(); // the trigger toggled it
    await user.click(screen.getByRole("button", { name: "Actions" }));
    await user.click(document.body);
    expect(onClose).toHaveBeenCalledWith("clickAway");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("focus moving to another control closes it", async () => {
    const onClose = vi.fn();
    const user = await openMenu({ onClose });
    // Pressing a focusable control moves focus before the click lands.
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(onClose).toHaveBeenCalledWith("focusOut");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("a header names the menu", async () => {
    await openMenu({ header: "Download as" });
    expect(screen.getByRole("menu", { name: "Download as" })).toBeInTheDocument();
  });

  it("with search, focus starts in the field and ArrowDown reaches the rows", async () => {
    const user = await openMenu({
      search: <WizSearchBar placeholder="Search categories" aria-label="Search categories" />,
      footer: <WizButton label="Apply" />,
    });
    const field = screen.getByRole("searchbox", { name: "Search categories" });
    await waitFor(() => expect(field).toHaveFocus());
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Add note" })).toHaveFocus();
  });

  it("is a plain menu without a search or footer", async () => {
    await openMenu();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(screen.getByRole("menu", { name: "Line actions" })).toBeInTheDocument();
  });

  it("with a search or footer it is a named dialog holding the menu", async () => {
    await openMenu({ id: "line-actions", footer: <WizButton label="Apply" /> });
    const dialog = screen.getByRole("dialog", { name: "Line actions" });
    expect(dialog).toHaveAttribute("id", "line-actions");
    const menu = screen.getByRole("menu", { name: "Line actions" });
    expect(dialog).toContainElement(menu);
    expect(menu).not.toHaveAttribute("id");
    // The footer's actions sit in the dialog, outside the menu.
    expect(menu).not.toContainElement(screen.getByRole("button", { name: "Apply" }));
  });

  it("a header names the dialog too", async () => {
    await openMenu({ header: "Download as", footer: <WizButton label="Apply" /> });
    expect(screen.getByRole("dialog", { name: "Download as" })).toBeInTheDocument();
  });

  it("ArrowUp from the first row goes back to the search field", async () => {
    const user = await openMenu({
      search: <WizSearchBar placeholder="Search categories" aria-label="Search categories" />,
    });
    const field = screen.getByRole("searchbox", { name: "Search categories" });
    await waitFor(() => expect(field).toHaveFocus());
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Duplicate line item" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("menuitem", { name: "Add note" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(field).toHaveFocus();
  });

  it("without a search, ArrowUp from the first row wraps to the last", async () => {
    const user = await openMenu();
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Add note" })).toHaveFocus(),
    );
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("menuitem", { name: "Remove from cart" })).toHaveFocus();
  });

  it("tells the panel how much room the window has", async () => {
    await openMenu();
    const popper = screen.getByRole("menu").closest(".MuiPopper-root") as HTMLElement;
    await waitFor(() =>
      expect(popper.style.getPropertyValue("--wiz-dropdown-room")).toMatch(/px$/),
    );
  });

  it("re-rendering (e.g. after a row toggles) leaves focus where it is", async () => {
    function Filter() {
      const [on, setOn] = useState(false);
      const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
      return (
        <>
          <button ref={setAnchor} type="button">
            Category
          </button>
          <WizDropdownMenu
            open
            anchorEl={anchor}
            onClose={() => {}}
            label="Category"
            search={<WizSearchBar placeholder="Search" aria-label="Search" />}
          >
            <WizMenuItem leading="checkbox" checked={on} onClick={() => setOn((v) => !v)}>
              Chandelier
            </WizMenuItem>
          </WizDropdownMenu>
        </>
      );
    }
    const user = userEvent.setup();
    render(<Filter />);
    await waitFor(() => expect(screen.getByRole("searchbox")).toHaveFocus());
    await user.keyboard("{ArrowDown}");
    const row = screen.getByRole("menuitemcheckbox", { name: "Chandelier" });
    await user.keyboard(" ");
    expect(row).toHaveAttribute("aria-checked", "true");
    expect(row).toHaveFocus();
  });
});
