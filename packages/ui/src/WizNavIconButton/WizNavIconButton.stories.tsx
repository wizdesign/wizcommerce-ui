import type { Meta, StoryObj } from "@storybook/react";
import { WizNavIconButton } from "./WizNavIconButton";

const meta: Meta<typeof WizNavIconButton> = {
  title: "Atoms/WizNavIconButton",
  component: WizNavIconButton,
  args: { icon: "heart", "aria-label": "Wishlist", size: "md", active: false },
};
export default meta;

export const Playground: StoryObj<typeof WizNavIconButton> = {};

export const Toolbar: StoryObj<typeof WizNavIconButton> = {
  render: () => (
    <nav aria-label="Shop tools" style={{ display: "flex", gap: 8 }}>
      <WizNavIconButton icon="search" aria-label="Search" />
      <WizNavIconButton icon="heart" aria-label="Wishlist" active />
      <WizNavIconButton icon="cart" aria-label="Cart" />
    </nav>
  ),
};
