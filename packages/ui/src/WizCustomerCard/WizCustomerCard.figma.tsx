import type { FigmaMapping } from "../_story/figma";
import { WizCustomerCard } from "./WizCustomerCard";

const noop = () => {};

const mapping: FigmaMapping = {
  render: (p) => (
    <WizCustomerCard
      style={{ width: 380 }}
      name={String(p.Name ?? "Brass House Traders")}
      code={String(p.Code ?? "CUS-10482")}
      address={String(p.Address ?? "14, 2nd Cross, Indiranagar, Bengaluru")}
      orders={String(p.Orders ?? "8 orders")}
      quotes={String(p.Quotes ?? "12 quotes")}
      drafts={String(p.Drafts ?? "1 draft")}
      avatar={p["Show avatar"] !== false}
      avatarColor="green"
      badge={p["Show badge"] === false ? undefined : "Customer"}
      onCart={p["Show cart"] === false ? undefined : noop}
      onView={noop}
    />
  ),
};
export default mapping;
