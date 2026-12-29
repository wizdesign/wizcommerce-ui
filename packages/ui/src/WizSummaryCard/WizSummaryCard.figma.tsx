import type { FigmaMapping } from "../_story/figma";
import { WizSummaryCard } from "./WizSummaryCard";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizSummaryCard
      style={{ width: 378.67 }}
      title={String(p.Title ?? "Outstanding balance")}
      value={String(p.Value ?? "₹202.4K")}
      badge={p["Show badge"] === false ? undefined : "12 Overdue"}
      badgeColor="red"
      legend={
        p["Show legend"] === false
          ? undefined
          : [
              {
                label: String(p["Legend 1 label"] ?? "Paid"),
                value: String(p["Legend 1 value"] ?? "₹4.24M"),
              },
              {
                label: String(p["Legend 2 label"] ?? "Outstanding"),
                value: String(p["Legend 2 value"] ?? "₹202.4K"),
              },
              {
                label: String(p["Legend 3 label"] ?? "Overdue"),
                value: String(p["Legend 3 value"] ?? "12"),
              },
            ]
      }
      footer={
        p["Show footer"] === false
          ? undefined
          : String(p.Footer ?? "312 confirmed · 14 unfulfilled")
      }
    />
  ),
};
export default mapping;
