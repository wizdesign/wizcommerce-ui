import type { FigmaMapping } from "../_story/figma";
import { WizAgentStatusBanner } from "./WizAgentStatusBanner";

const noop = () => {};

const mapping: FigmaMapping = {
  render: (p) => {
    const mobile = p.Platform === "Mobile";
    return (
      <WizAgentStatusBanner
        state={String(p.State).toLowerCase() as "success" | "warning" | "error"}
        platform={mobile ? "mobile" : "web"}
        title={String(p.Title)}
        body={p["Show body"] === false ? undefined : String(p.Body)}
        icon={p.Icon !== false}
        // Figma's CTA label lives on the nested WizButton ("View details").
        action={p.CTA === true ? { label: "View details", onClick: noop } : undefined}
        // Web fills its container (836 px in the component set); Mobile is 343 px.
        style={{ width: mobile ? 343 : 836 }}
      />
    );
  },
};
export default mapping;
