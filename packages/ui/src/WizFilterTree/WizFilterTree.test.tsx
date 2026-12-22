import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WizFilterTree } from "./WizFilterTree";
import type { WizFilterTreeItem, WizFilterTreeProps } from "./WizFilterTree.types";

const items: WizFilterTreeItem[] = [
  {
    id: "gifts",
    label: "Gifts",
    count: 12,
    children: [
      {
        id: "beauty",
        label: "Beauty & Wellness",
        count: 4,
        children: [
          { id: "lip-balm", label: "Lip Balm", count: 1 },
          { id: "hand-cream", label: "Hand Cream", count: 3 },
        ],
      },
      { id: "candles", label: "Candles", count: 8 },
    ],
  },
  { id: "home", label: "Home Decor", count: 30 },
];

const setup = (props: Partial<WizFilterTreeProps> = {}) => {
  const user = userEvent.setup();
  const onCheckedChange = vi.fn();
  const onExpandedChange = vi.fn();
  render(
    <WizFilterTree
      label="Category"
      items={items}
      onCheckedChange={onCheckedChange}
      onExpandedChange={onExpandedChange}
      {...props}
    />,
  );
  return { user, onCheckedChange, onExpandedChange };
};
const row = (name: string | RegExp) => screen.getByRole("treeitem", { name });

describe("WizFilterTree", () => {
  it("is a named tree of top-level rows, with counts read out", () => {
    setup();
    const tree = screen.getByRole("tree", { name: "Category" });
    const rows = within(tree).getAllByRole("treeitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveAccessibleName("Gifts, 12 products");
    expect(rows[0]).toHaveAttribute("aria-expanded", "false");
    expect(rows[0]).toHaveAttribute("aria-level", "1");
    expect(rows[0]).toHaveAttribute("aria-posinset", "1");
    expect(rows[0]).toHaveAttribute("aria-setsize", "2");
    expect(rows[1]).not.toHaveAttribute("aria-expanded");
    expect(within(rows[0] as HTMLElement).getByText("(12)")).toBeInTheDocument();
  });

  it("opens the branches that hold ticked leaves, and parents show the dash", () => {
    setup({ checked: ["lip-balm"] });
    expect(row(/^Gifts/)).toHaveAttribute("aria-expanded", "true");
    expect(row(/^Beauty/)).toHaveAttribute("aria-expanded", "true");
    expect(row(/^Lip Balm/)).toHaveAttribute("aria-checked", "true");
    expect(row(/^Beauty/)).toHaveAttribute("aria-checked", "mixed");
    expect(row(/^Gifts/)).toHaveAttribute("aria-checked", "mixed");
    expect(row(/^Beauty/)).toHaveAttribute("aria-level", "2");
    expect(row(/^Lip Balm/)).toHaveAttribute("aria-level", "3");
  });

  it("a parent is ticked when all its leaves are", () => {
    setup({ checked: ["lip-balm", "hand-cream"] });
    expect(row(/^Beauty/)).toHaveAttribute("aria-checked", "true");
    expect(row(/^Gifts/)).toHaveAttribute("aria-checked", "mixed");
  });

  it("ticking a parent ticks every leaf under it; ticking it again clears them", async () => {
    const { user, onCheckedChange } = setup();
    await user.click(row(/^Gifts/));
    expect(onCheckedChange).toHaveBeenLastCalledWith(["lip-balm", "hand-cream", "candles"]);
    expect(row(/^Gifts/)).toHaveAttribute("aria-checked", "true");
    await user.click(row(/^Gifts/));
    expect(onCheckedChange).toHaveBeenLastCalledWith([]);
  });

  it("a mixed parent ticks the rest", async () => {
    const { user, onCheckedChange } = setup({ defaultChecked: ["lip-balm"] });
    await user.click(row(/^Beauty/));
    expect(onCheckedChange).toHaveBeenLastCalledWith(["lip-balm", "hand-cream"]);
  });

  it("the toggle opens a row without ticking it", async () => {
    const { user, onCheckedChange, onExpandedChange } = setup();
    const gifts = row(/^Gifts/);
    await user.click(gifts.querySelector(".toggle") as HTMLElement);
    expect(onExpandedChange).toHaveBeenLastCalledWith(["gifts"]);
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(row(/^Candles/)).toBeInTheDocument();
  });

  it("is one tab stop, and the keys move, open, close and tick", async () => {
    const { user, onCheckedChange } = setup();
    await user.tab();
    expect(row(/^Gifts/)).toHaveFocus();
    expect(row(/^Home/)).toHaveAttribute("tabindex", "-1");
    await user.keyboard("{ArrowDown}");
    expect(row(/^Home/)).toHaveFocus();
    await user.keyboard("{ArrowUp}{ArrowRight}");
    expect(row(/^Gifts/)).toHaveAttribute("aria-expanded", "true");
    expect(row(/^Gifts/)).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(row(/^Beauty/)).toHaveFocus();
    await user.keyboard("{End}");
    expect(row(/^Home/)).toHaveFocus();
    await user.keyboard("{Home}{ArrowDown}{ArrowDown}");
    expect(row(/^Candles/)).toHaveFocus();
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith(["candles"]);
    await user.keyboard("{ArrowLeft}");
    expect(row(/^Gifts/)).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(row(/^Gifts/)).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("treeitem", { name: /^Candles/ })).not.toBeInTheDocument();
    // Tabbing away and back lands on the last row used.
    await user.tab({ shift: true });
    await user.tab();
    expect(row(/^Gifts/)).toHaveFocus();
  });

  it("when the focused row's branch closes, the tab stop moves to its parent", async () => {
    const { user } = setup({ defaultExpanded: ["gifts"] });
    await user.tab();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(row(/^Candles/)).toHaveFocus();
    await user.click(row(/^Gifts/).querySelector(".toggle") as HTMLElement);
    expect(row(/^Gifts/)).toHaveAttribute("tabindex", "0");
  });

  it("disabled rows can't be ticked, and ticking the parent skips them", async () => {
    const { user, onCheckedChange } = setup({
      defaultExpanded: ["gifts"],
      items: [
        {
          id: "gifts",
          label: "Gifts",
          children: [
            { id: "candles", label: "Candles" },
            { id: "seasonal", label: "Seasonal", disabled: true },
          ],
        },
      ],
    });
    expect(row("Seasonal")).toHaveAttribute("aria-disabled", "true");
    await user.click(row("Seasonal"));
    expect(onCheckedChange).not.toHaveBeenCalled();
    await user.click(row("Gifts"));
    expect(onCheckedChange).toHaveBeenLastCalledWith(["candles"]);
    expect(row("Gifts")).toHaveAttribute("aria-checked", "mixed");
  });

  it("can hide counts", () => {
    setup({ showCount: false });
    expect(row("Gifts")).not.toHaveTextContent("(12)");
  });

  it("reads the count with countLabel", () => {
    setup({ countLabel: (n) => `${n} items` });
    expect(row("Gifts, 12 items")).toBeInTheDocument();
  });

  it("disables a parent whose children are all disabled", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <WizFilterTree
        label="Category"
        defaultExpanded={["sale"]}
        onCheckedChange={onCheckedChange}
        items={[
          {
            id: "sale",
            label: "Sale",
            children: [
              { id: "a", label: "A", disabled: true },
              { id: "b", label: "B", disabled: true },
            ],
          },
          { id: "new", label: "New" },
        ]}
      />,
    );
    const sale = row("Sale");
    expect(sale).toHaveAttribute("aria-disabled", "true");
    await user.click(within(sale).getByText("Sale"));
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(row("New")).not.toHaveAttribute("aria-disabled");
  });
});
