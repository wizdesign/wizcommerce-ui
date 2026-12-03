import { fireEvent, render, screen } from "@testing-library/react";
import { WizTreeNode } from "./WizTreeNode";

describe("WizTreeNode", () => {
  it("is a treeitem with level, expanded and checked state", () => {
    render(<WizTreeNode label="Gifts" depth={1} hasChildren expanded checked="mixed" />);
    const row = screen.getByRole("treeitem");
    expect(row).toHaveAttribute("aria-level", "2");
    expect(row).toHaveAttribute("aria-expanded", "true");
    expect(row).toHaveAttribute("aria-checked", "mixed");
  });
  it("leaf rows have no aria-expanded", () => {
    render(<WizTreeNode label="Candles" />);
    expect(screen.getByRole("treeitem")).not.toHaveAttribute("aria-expanded");
  });
  it("Right opens, Space checks", () => {
    const onToggle = vi.fn();
    const onCheckedChange = vi.fn();
    render(
      <WizTreeNode
        label="Gifts"
        hasChildren
        onToggle={onToggle}
        onCheckedChange={onCheckedChange}
      />,
    );
    const row = screen.getByRole("treeitem");
    fireEvent.keyDown(row, { key: "ArrowRight" });
    fireEvent.keyDown(row, { key: " " });
    expect(onToggle).toHaveBeenCalledWith(true);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
