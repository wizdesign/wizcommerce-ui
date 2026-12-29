import type { FigmaMapping } from "../_story/figma";
import { WizNavIconButton } from "./WizNavIconButton";
import { HeartIcon } from "@wizdesign/icons";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizNavIconButton
      icon={HeartIcon}
      aria-label="Wishlist"
      size={p.Size as "xs" | "sm" | "md"}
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
