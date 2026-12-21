import MenuList from "@mui/material/MenuList";
import { CardsIcon } from "@wizdesign/icons/CardsIcon";
import type { FigmaMapping } from "../_story/figma";
import { WizMenuItem } from "./WizMenuItem";
import type { WizMenuItemLeading } from "./WizMenuItem.types";

const mapping: FigmaMapping = {
  render: (p) => (
    // MUI's MenuItem needs a MenuList around it; it fills the Figma frame width (280).
    <MenuList disablePadding sx={{ width: "100%" }}>
      <WizMenuItem
        leading={String(p.Leading).toLowerCase() as WizMenuItemLeading}
        icon={CardsIcon}
        tone={p.Tone === "Destructive" ? "destructive" : "default"}
        disabled={p.State === "Disabled"}
        description={p["Show description"] === true ? String(p.Description) : undefined}
        count={p["Show count"] === true ? String(p.Count) : undefined}
        submenu={p["Show chevron"] === true}
        tileBackground={p["Tile background"] !== false}
      >
        {String(p.Label)}
      </WizMenuItem>
    </MenuList>
  ),
  state: (p) =>
    p.State === "Hover"
      ? { hover: true }
      : p.State === "Focus"
        ? { focusVisible: true }
        : undefined,
};
export default mapping;
