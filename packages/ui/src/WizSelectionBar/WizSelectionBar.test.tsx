import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizButton } from "../WizButton";
import { WizSelectionBar } from "./WizSelectionBar";

describe("WizSelectionBar", () => {
  it("is a named toolbar with a polite count", () => {
    render(<WizSelectionBar count={2} onClear={() => {}} />);
    const bar = screen.getByRole("toolbar", { name: "Bulk actions" });
    expect(bar).toHaveAttribute("aria-orientation", "horizontal");
    expect(screen.getByRole("status")).toHaveTextContent("2 selected");
  });

  it("uses the count label and clears", async () => {
    const onClear = vi.fn();
    render(<WizSelectionBar count={4} countLabel="4 products selected" onClear={onClear} />);
    expect(screen.getByRole("status")).toHaveTextContent("4 products selected");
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

  it("shows a dismiss button on mobile and no Clear", async () => {
    const onDismiss = vi.fn();
    render(<WizSelectionBar layout="mobile" count={2} onDismiss={onDismiss} />);
    expect(screen.queryByRole("button", { name: "Clear selection" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
