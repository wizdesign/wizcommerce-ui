import { CurrencyDollarIcon } from "@wizdesign/icons/CurrencyDollarIcon";
import type { FigmaMapping } from "../_story/figma";
import { WizStatCard } from "./WizStatCard";
import type { WizStatCardColor } from "./WizStatCard.types";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizStatCard
      style={{ width: 260 }}
      href="#"
      onClick={(e) => e.preventDefault()}
      label={String(p.Label ?? "Total revenue")}
      value={String(p.Value ?? "₹4.24L")}
      icon={CurrencyDollarIcon}
      color={String(p.Color ?? "Success").toLowerCase() as WizStatCardColor}
      chevron={p["Show chevron"] !== false}
    />
  ),
  state: (p) =>
    p.State === "Hover"
      ? { hover: true }
      : p.State === "Focus"
        ? { focusVisible: true }
        : undefined,
};
export default mapping;
