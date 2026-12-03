import type { FigmaMapping } from "../_story/figma";
import { WizNavIconButton } from "./WizNavIconButton";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizNavIconButton
      icon="heart"
      aria-label="Wishlist"
      size={p.Size as "sm" | "md"}
      active={p.State === "active"}
    />
  ),
  state: (p) =>
    p.State === "hover"
      ? { hover: true }
      : p.State === "focus"
        ? { focusVisible: true }
        : undefined,
};
export default mapping;
