import type { FigmaMapping } from "../_story/figma";
import { WizAvatar } from "./WizAvatar";
import type { WizAvatarColor, WizAvatarSize } from "./WizAvatar.types";

const mapping: FigmaMapping = {
  render: (p) => {
    const size = p.Size as WizAvatarSize;
    if (p.Type === "image") return <WizAvatar size={size} src="/figma-assets/avatar.png" />;
    if (p.Type === "icon") return <WizAvatar size={size} />;
    return (
      <WizAvatar
        size={size}
        initials={String(p.Initials)}
        color={String(p.Color).toLowerCase() as WizAvatarColor}
      />
    );
  },
};
export default mapping;
