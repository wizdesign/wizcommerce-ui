import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WizColumnListItem } from "./WizColumnListItem";

const inList = (ui: React.ReactElement) => render(<ul>{ui}</ul>);

describe("WizColumnListItem", () => {
  it("is a checkbox named by the column, toggled by clicking the name", () => {
    const onCheckedChange = vi.fn();
    inList(<WizColumnListItem name="Order value" checked onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole("checkbox", { name: "Order value" }) as HTMLInputElement;
    expect(box.checked).toBe(true);
    fireEvent.click(screen.getByText("Order value"));
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it("locks a column: ticked, disabled, described as always shown, no handle", () => {
    inList(<WizColumnListItem name="Customer" locked />);
    const box = screen.getByRole("checkbox", { name: "Customer" }) as HTMLInputElement;
    expect(box.checked).toBe(true);
    expect(box.disabled).toBe(true);
    expect(box.getAttribute("aria-describedby")).toBeTruthy();
    expect(
      document.getElementById(box.getAttribute("aria-describedby") ?? "")?.textContent,
    ).toBe("always shown");
    expect(screen.queryByRole("button", { name: "Reorder Customer" })).toBeNull();
  });

  it("has a pin toggle only when pinning is allowed", () => {
    const onPinnedChange = vi.fn();
    const { rerender } = inList(<WizColumnListItem name="Created on" />);
    expect(screen.queryByRole("button", { name: "Pin Created on" })).toBeNull();
    rerender(
      <ul>
        <WizColumnListItem name="Created on" onPinnedChange={onPinnedChange} />
      </ul>,
    );
    const pin = screen.getByRole("button", { name: "Pin Created on" });
    expect(pin.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(pin);
    expect(onPinnedChange).toHaveBeenCalledWith(true);
  });

  it("reorders with Space and the arrow keys, announcing the new position", () => {
    function Two() {
      const [names, setNames] = useState(["Order value", "Created on"]);
      return (
        <ul>
          {names.map((name, i) => (
            <WizColumnListItem
              key={name}
              name={name}
              position={i + 1}
              count={names.length}
              onMove={(step) =>
                setNames((all) => {
                  const next = [...all];
                  const to = i + step;
                  if (to < 0 || to >= next.length) return all;
                  next.splice(i, 1);
                  next.splice(to, 0, name);
                  return next;
                })
              }
            />
          ))}
        </ul>
      );
    }
    render(<Two />);
    const handle = screen.getByRole("button", { name: "Reorder Order value" });
    act(() => handle.focus());
    fireEvent.keyDown(handle, { key: " " });
    expect(handle.getAttribute("aria-pressed")).toBe("true");
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    expect(
      screen
        .getAllByRole("checkbox")
        .map((b) => b.getAttribute("id") && b.closest("li")?.textContent),
    ).toEqual([expect.stringContaining("Created on"), expect.stringContaining("Order value")]);
    expect(document.activeElement).toBe(handle);
    expect(screen.getByText("Order value, moved to position 2 of 2")).toBeTruthy();
    fireEvent.keyDown(handle, { key: " " });
    expect(handle.getAttribute("aria-pressed")).toBe("false");
  });

  it("cancels a keyboard move with Escape", () => {
    const onMoveCancel = vi.fn();
    inList(
      <WizColumnListItem name="PO number" onMove={() => {}} onMoveCancel={onMoveCancel} />,
    );
    const handle = screen.getByRole("button", { name: "Reorder PO number" });
    fireEvent.keyDown(handle, { key: " " });
    fireEvent.keyDown(handle, { key: "Escape" });
    expect(onMoveCancel).toHaveBeenCalledOnce();
    expect(handle.getAttribute("aria-pressed")).toBe("false");
  });
});
