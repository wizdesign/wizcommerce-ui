import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useLayoutEffect } from "react";
import { WizButton } from "../WizButton";
import { WizSelectionBar } from "./WizSelectionBar";

describe("WizSelectionBar", () => {
  it("is a named toolbar with a polite count", async () => {
    render(<WizSelectionBar count={2} onClear={() => {}} />);
    const bar = screen.getByRole("toolbar", { name: "Bulk actions" });
    expect(bar).toHaveAttribute("aria-orientation", "horizontal");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("2 selected"));
  });

  it("mounts the live region empty and fills it after mount, so the first count is read", async () => {
    let atMount: string | null = null;
    const Probe = () => {
      // A layout effect runs in the commit that mounts the bar, before its passive effects.
      useLayoutEffect(() => {
        atMount ??= document.querySelector("[role=status]")?.textContent ?? "missing";
      });
      return null;
    };
    render(
      <>
        <WizSelectionBar count={1} />
        <Probe />
      </>,
    );
    expect(atMount).toBe("");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("1 selected"));
  });

  it("uses the count label and clears", async () => {
    const onClear = vi.fn();
    render(<WizSelectionBar count={4} countLabel="4 products selected" onClear={onClear} />);
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("4 products selected"),
    );
    await userEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it("keeps the actions in order, primary last", () => {
    render(
      <WizSelectionBar count={2} onClear={() => {}}>
        <WizButton variant="secondary" label="Cancel" />
        <WizButton label="Add to cart" />
      </WizSelectionBar>,
    );
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual([
      "Clear selection",
      "Cancel",
      "Add to cart",
    ]);
  });

  it("moves between buttons with the arrow keys, Home and End", () => {
    render(
      <WizSelectionBar count={2} onClear={() => {}}>
        <WizButton variant="secondary" label="Cancel" />
        <WizButton label="Add to cart" />
      </WizSelectionBar>,
    );
    const [clear, cancel, add] = screen.getAllByRole("button") as [
      HTMLElement,
      HTMLElement,
      HTMLElement,
    ];
    clear.focus();
    fireEvent.keyDown(clear, { key: "ArrowRight" });
    expect(cancel).toHaveFocus();
    fireEvent.keyDown(cancel, { key: "End" });
    expect(add).toHaveFocus();
    fireEvent.keyDown(add, { key: "ArrowRight" });
    expect(clear).toHaveFocus();
    fireEvent.keyDown(clear, { key: "ArrowLeft" });
    expect(add).toHaveFocus();
  });

  it("is one Tab stop: the last-focused button", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <WizSelectionBar count={2} onClear={() => {}}>
          <WizButton variant="secondary" label="Cancel" />
          <WizButton label="Add to cart" />
        </WizSelectionBar>
        <button type="button">After</button>
      </>,
    );
    const [, clear, cancel, add] = screen.getAllByRole("button") as HTMLElement[];
    expect([clear, cancel, add].map((b) => b?.tabIndex)).toEqual([0, -1, -1]);
    screen.getByRole("button", { name: "Before" }).focus();
    await user.tab();
    expect(clear).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
    (clear as HTMLElement).focus();
    fireEvent.keyDown(clear as HTMLElement, { key: "End" });
    expect(add).toHaveFocus();
    expect([clear, cancel, add].map((b) => b?.tabIndex)).toEqual([-1, -1, 0]);
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Before" })).toHaveFocus();
    await user.tab();
    expect(add).toHaveFocus();
  });

  it("shows a dismiss button on mobile and no Clear", async () => {
    const onDismiss = vi.fn();
    render(<WizSelectionBar layout="mobile" count={2} onDismiss={onDismiss} />);
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
