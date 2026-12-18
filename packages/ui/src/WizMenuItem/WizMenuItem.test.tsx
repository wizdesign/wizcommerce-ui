import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MenuList from "@mui/material/MenuList";
import type { ReactNode } from "react";
import { PencilIcon } from "@wizdesign/icons/PencilIcon";
import { WizMenuItem } from "./WizMenuItem";

const menu = (children: ReactNode) =>
  render(
    <MenuList aria-label="Order" disabledItemsFocusable>
      {children}
    </MenuList>,
  );

describe("WizMenuItem", () => {
  it("is a menuitem named by its label, with the description as part of the row", () => {
    menu(
      <WizMenuItem icon={PencilIcon} description="Opens the note editor">
        Add note
      </WizMenuItem>,
    );
    const item = screen.getByRole("menuitem", { name: /Add note/ });
    expect(item).toHaveTextContent("Opens the note editor");
    expect(item.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("Radio and Checkbox items expose aria-checked", () => {
    menu(
      <>
        <WizMenuItem leading="radio" checked>
          Price: low to high
        </WizMenuItem>
        <WizMenuItem leading="radio">Newest</WizMenuItem>
        <WizMenuItem leading="checkbox" count={24}>
          Brass
        </WizMenuItem>
      </>,
    );
    expect(screen.getByRole("menuitemradio", { name: "Price: low to high" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("menuitemradio", { name: "Newest" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    expect(screen.getByRole("menuitemcheckbox", { name: /Brass/ })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });

  it("arrow keys move between items and Enter selects", async () => {
    const user = userEvent.setup();
    const onDuplicate = vi.fn();
    menu(
      <>
        <WizMenuItem>Rename</WizMenuItem>
        <WizMenuItem onClick={onDuplicate}>Duplicate</WizMenuItem>
      </>,
    );
    screen.getByRole("menuitem", { name: "Rename" }).focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onDuplicate).toHaveBeenCalledOnce();
  });

  it("disabled items stay focusable and readable but can't be selected", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    menu(
      <>
        <WizMenuItem>Rename</WizMenuItem>
        <WizMenuItem disabled onClick={onDelete} tone="destructive">
          Delete
        </WizMenuItem>
      </>,
    );
    screen.getByRole("menuitem", { name: "Rename" }).focus();
    await user.keyboard("{ArrowDown}");
    const del = screen.getByRole("menuitem", { name: "Delete" });
    expect(del).toHaveFocus();
    expect(del).toHaveAttribute("aria-disabled", "true");
    await user.keyboard("{Enter}");
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("a submenu item announces its popup", () => {
    menu(
      <WizMenuItem submenu aria-expanded={false}>
        Export
      </WizMenuItem>,
    );
    const item = screen.getByRole("menuitem", { name: "Export" });
    expect(item).toHaveAttribute("aria-haspopup", "menu");
    expect(item).toHaveAttribute("aria-expanded", "false");
  });

  it("draws the tile background unless tileBackground is false", () => {
    menu(
      <>
        <WizMenuItem leading="tile" icon={PencilIcon}>
          With
        </WizMenuItem>
        <WizMenuItem leading="tile" icon={PencilIcon} tileBackground={false}>
          Without
        </WizMenuItem>
      </>,
    );
    const tile = (name: string) =>
      screen.getByRole("menuitem", { name }).querySelector(".tile") as HTMLElement;
    expect(getComputedStyle(tile("With")).backgroundColor).not.toBe("");
    expect(getComputedStyle(tile("With")).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(tile("Without")).backgroundColor).toMatch(
      /^$|rgba\(0, 0, 0, 0\)|transparent/,
    );
  });
});
