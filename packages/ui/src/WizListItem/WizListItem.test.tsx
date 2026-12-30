import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WizListItem } from "./WizListItem";

const inList = (ui: React.ReactElement) => render(<ul>{ui}</ul>);

describe("WizListItem", () => {
  it("is a list item with the title and badge read in order", () => {
    inList(<WizListItem format="status" title="Priya Raman" badge="Active" />);
    expect(screen.getByRole("listitem").textContent).toBe("Priya RamanActive");
  });

  it("hides the default avatar from screen readers, since the name is written beside it", () => {
    inList(<WizListItem title="Riya Sharma" subtitle="Head of purchasing" />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("RS")).toBeTruthy();
    expect(screen.getByText("Head of purchasing")).toBeTruthy();
  });

  it("drops the avatar when avatar is false", () => {
    inList(<WizListItem title="Riya Sharma" avatar={false} />);
    expect(screen.queryByText("RS")).toBeNull();
  });

  it("makes the title a link covering the row when given href", () => {
    inList(<WizListItem title="Riya Sharma" href="#riya" />);
    expect(screen.getByRole("link", { name: "Riya Sharma" }).getAttribute("href")).toBe(
      "#riya",
    );
  });

  it("makes the title a button when given onClick", () => {
    const onClick = vi.fn();
    inList(<WizListItem format="detail" title="Brass House Traders" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Brass House Traders" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("marks the link or button with aria-current when selected", () => {
    const { unmount } = inList(<WizListItem title="Riya Sharma" href="#riya" selected />);
    expect(screen.getByRole("link", { name: "Riya Sharma" }).getAttribute("aria-current")).toBe(
      "true",
    );
    unmount();
    inList(<WizListItem format="detail" title="Brass House" onClick={() => {}} selected />);
    expect(
      screen.getByRole("button", { name: "Brass House" }).getAttribute("aria-current"),
    ).toBe("true");
  });

  it("leaves aria-current off rows that aren't selected", () => {
    inList(<WizListItem title="Riya Sharma" href="#riya" />);
    expect(screen.getByRole("link", { name: "Riya Sharma" }).hasAttribute("aria-current")).toBe(
      false,
    );
  });

  it("is an option with aria-selected in a picker, with no control inside it", () => {
    const onClick = vi.fn();
    render(
      <ul role="listbox" aria-label="Send to">
        <WizListItem title="Riya Sharma" radio selected onClick={onClick} tabIndex={0} />
        <WizListItem title="Arjun Mehta" radio />
      </ul>,
    );
    const [riya, arjun] = screen.getAllByRole("option") as [HTMLElement, HTMLElement];
    expect(riya.getAttribute("aria-selected")).toBe("true");
    expect(arjun.getAttribute("aria-selected")).toBe("false");
    expect(riya.tabIndex).toBe(0);
    expect(arjun.tabIndex).toBe(-1);
    expect(screen.queryByRole("button")).toBeNull();
    fireEvent.click(riya);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shows the tag and date on detail rows only", () => {
    const { rerender } = inList(
      <WizListItem format="detail" title="Oak & Iron Co." tag="Due" date="28 Nov" />,
    );
    expect(screen.getByText("Due")).toBeTruthy();
    expect(screen.getByText("28 Nov")).toBeTruthy();
    rerender(
      <ul>
        <WizListItem format="status" title="Oak & Iron Co." tag="Due" date="28 Nov" />
      </ul>,
    );
    expect(screen.queryByText("28 Nov")).toBeNull();
  });
});
