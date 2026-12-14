import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { WizCheckbox } from "../WizCheckbox";
import { WizFilterDropdown } from "./WizFilterDropdown";
import { choose, hidden, iconChoice, pick } from "../_story/controls";
import { ChevronDownIcon } from "@wiz-design/icons";

const meta: Meta<typeof WizFilterDropdown> = {
  title: "Atoms/WizFilterDropdown",
  component: WizFilterDropdown,
  argTypes: {
    label: pick(["Price", "Category", "Brand", "Under $50"]),
    subtext: choose({ "(none)": undefined, Subtext: "Subtext", "Any price": "Any price" }),
    leadingIcon: iconChoice,
    trailingIcon: iconChoice,
    menu: hidden,
  },
  // menu is a slot for a whole menu; the WithMenu story shows it.

  args: {
    label: "Price",
    size: "md",
    shape: "square",
    trailingIcon: ChevronDownIcon,
    selected: false,
    open: false,
  },
};
export default meta;

export const Playground: StoryObj<typeof WizFilterDropdown> = {};

/** Opens a menu below. The real menu is WizDropdownMenu (Phase 3); this stand-in uses WizCheckbox. */
export const WithMenu: StoryObj<typeof WizFilterDropdown> = {
  render: function WithMenu() {
    const [open, setOpen] = useState(false);
    const [on, setOn] = useState<string[]>([]);
    const options = ["Under $50", "$50–$200", "Over $200"];
    return (
      <div style={{ height: 220 }}>
        <WizFilterDropdown
          label="Price"
          size="md"
          trailingIcon={ChevronDownIcon}
          selected={on.length > 0}
          open={open}
          aria-label={on.length ? `Price: ${on.join(", ")}` : "Price"}
          onClick={() => setOpen(!open)}
          menu={
            <div
              role="group"
              aria-label="Price"
              style={{
                display: "grid",
                gap: 4,
                padding: 8,
                background: "white",
                boxShadow: "0 4px 16px rgba(0,0,0,.12)",
              }}
            >
              {options.map((o) => (
                <WizCheckbox
                  key={o}
                  label={o}
                  checked={on.includes(o)}
                  onCheckedChange={(v) => setOn(v ? [...on, o] : on.filter((x) => x !== o))}
                />
              ))}
            </div>
          }
        />
      </div>
    );
  },
};
