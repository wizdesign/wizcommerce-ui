import type { FigmaMapping } from "../_story/figma";
import { WizPaymentMethod } from "./WizPaymentMethod";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizPaymentMethod
      style={{ width: 380 }}
      label={String(p.Card)}
      last4={String(p.Card).replace(/\D/g, "").slice(-4)}
      brand="visa"
      name="figma-pay"
      checked={p.State === "Selected"}
    />
  ),
};
export default mapping;
