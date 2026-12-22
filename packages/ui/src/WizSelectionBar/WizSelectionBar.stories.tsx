import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronDownIcon } from "@wizdesign/icons/ChevronDownIcon";
import { WizButton } from "../WizButton";
import { WizDropdownMenu } from "../WizDropdownMenu";
import { WizMenuItem } from "../WizMenuItem";
import { WizCheckbox } from "../WizCheckbox";
import { WizSelectionBar } from "./WizSelectionBar";

const meta: Meta<typeof WizSelectionBar> = {
  title: "Molecules/WizSelectionBar",
  component: WizSelectionBar,
  args: { layout: "web", count: 2 },
};
export default meta;

export const Playground: StoryObj<typeof WizSelectionBar> = {
  render: (args) => (
    <div style={{ width: 600 }}>
      <WizSelectionBar {...args} onClear={() => {}} onDismiss={() => {}}>
        {args.layout === "web" ? (
          <WizButton variant="secondary" size="md" label="Cancel" />
        ) : null}
        {args.layout === "inline" ? null : <AddToCart />}
      </WizSelectionBar>
    </div>
  ),
};

/** Figma "Add to cart": a menu button that opens a WizDropdownMenu of carts. */
function AddToCart({ onPick }: { onPick?: (cart: string) => void }) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  const pick = (cart: string) => {
    onPick?.(cart);
    setOpen(false);
  };
  return (
    <>
      <WizButton
        ref={setAnchor}
        size="md"
        label="Add to cart"
        iconRight={ChevronDownIcon}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      />
      <WizDropdownMenu
        label="Add to cart"
        open={open}
        anchorEl={anchor}
        onClose={() => setOpen(false)}
      >
        <WizMenuItem onClick={() => pick("Hollis & Co.")}>Hollis & Co.</WizMenuItem>
        <WizMenuItem onClick={() => pick("Marlow Home")}>Marlow Home</WizMenuItem>
        <WizMenuItem onClick={() => pick("New cart")}>New cart</WizMenuItem>
      </WizDropdownMenu>
    </>
  );
}

/** Web replaces the table toolbar, Inline sits tinted inside a list, Mobile is the bottom bar. */
export const Layouts: StoryObj = {
  render: () => (
    <div style={{ display: "grid", gap: 24, width: 600, padding: 24 }}>
      <WizSelectionBar count={2} onClear={() => {}}>
        <WizButton variant="secondary" size="md" label="Cancel" />
        <AddToCart />
      </WizSelectionBar>
      <WizSelectionBar
        layout="inline"
        count={4}
        countLabel="4 products selected"
        onClear={() => {}}
      />
      <div style={{ width: 362 }}>
        <WizSelectionBar layout="mobile" count={2} onDismiss={() => {}}>
          <AddToCart />
        </WizSelectionBar>
      </div>
    </div>
  ),
};

const products = ["Linen throw", "Oak side table", "Ceramic vase", "Wool rug"];

/**
 * As the doc asks: the bar swaps in where the toolbar was at the first tick, the count is
 * announced politely, and Clear returns focus to the last-ticked row.
 */
export const OverAList: StoryObj = {
  render: function Render() {
    const [picked, setPicked] = useState<string[]>([]);
    const last = useRef<HTMLInputElement | null>(null);
    const toggle = (name: string) => {
      last.current = document.activeElement as HTMLInputElement | null;
      setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]));
    };
    return (
      <div style={{ width: 600, display: "grid", gap: 12 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center" }}>
          {picked.length ? (
            <WizSelectionBar
              style={{ flex: 1 }}
              count={picked.length}
              countLabel={`${picked.length} ${picked.length === 1 ? "product" : "products"} selected`}
              onClear={() => {
                setPicked([]);
                last.current?.focus();
              }}
            >
              <WizButton
                variant="error"
                size="md"
                label={`Delete ${picked.length} ${picked.length === 1 ? "product" : "products"}`}
              />
              <AddToCart />
            </WizSelectionBar>
          ) : (
            <strong>Products</strong>
          )}
        </div>
        {products.map((name) => (
          <WizCheckbox
            key={name}
            label={name}
            checked={picked.includes(name)}
            onCheckedChange={() => toggle(name)}
          />
        ))}
      </div>
    );
  },
};
