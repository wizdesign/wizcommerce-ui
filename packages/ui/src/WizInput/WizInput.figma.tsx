import type { FigmaMapping } from "../_story/figma";
import { SearchIcon } from "@wizdesign/icons/SearchIcon";
import { EyeIcon } from "@wizdesign/icons/EyeIcon";
import type { WizIconComponent } from "@wizdesign/icons";
import { WizInput } from "./WizInput";

// Figma's Leading / Trailing icon swap, by icon name. Defaults: search, eye.
const SWAP: Record<string, WizIconComponent> = { search: SearchIcon, eye: EyeIcon };
const swap = (name: string | boolean | undefined, fallback: WizIconComponent) =>
  SWAP[String(name)] ?? fallback;

const mapping: FigmaMapping = {
  render: (p) => {
    const showLabel = p["Show label"] !== false;
    const error = p.State === "Error";
    return (
      <WizInput
        variant={p.Variant === "Filled" ? "filled" : "outlined"}
        size={p.Size as "sm" | "md" | "lg"}
        labelPlacement={p["Label placement"] === "Inline" ? "inline" : "above"}
        label={showLabel ? String(p.Label) : undefined}
        aria-label={showLabel ? undefined : String(p.Label)}
        placeholder={String(p.Placeholder)}
        value={p.State === "Empty" ? "" : String(p.Value)}
        onChange={() => {}}
        // In Error the helper text carries the message and is always shown.
        helperText={
          error || p["Show helper text"] === true ? String(p["Helper text"]) : undefined
        }
        error={error}
        disabled={p.State === "Disabled"}
        readOnly={p.State === "Read only"}
        iconLeft={
          p["Leading icon"] === true ? swap(p["Leading icon swap"], SearchIcon) : undefined
        }
        iconRight={
          p["Trailing icon"] === true ? swap(p["Trailing icon swap"], EyeIcon) : undefined
        }
      />
    );
  },
  state: (p) => (p.State === "Focused" ? { focusWithin: true } : undefined),
};
export default mapping;
