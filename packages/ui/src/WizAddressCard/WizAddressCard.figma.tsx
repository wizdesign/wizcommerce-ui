import type { FigmaMapping } from "../_story/figma";
import { WizAddressCard } from "./WizAddressCard";

const mapping: FigmaMapping = {
  render: (p) => {
    const address = p.Type === "Address";
    return (
      <WizAddressCard
        style={{ width: 421 }}
        type={address ? "address" : "contact"}
        title={
          p["Show title"] === false
            ? undefined
            : String(address ? p["Address title"] : p["Contact title"])
        }
        aria-label={p["Show title"] === false ? "Customer details" : undefined}
        name={String(p.Name)}
        role={String(p.Role)}
        email={String(p.Email)}
        address={String(p.Address)}
        phone={String(p.Phone)}
        onEdit={p["Show edit"] === false ? undefined : () => {}}
      />
    );
  },
};
export default mapping;
