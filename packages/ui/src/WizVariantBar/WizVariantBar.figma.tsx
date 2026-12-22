import type { FigmaMapping } from "../_story/figma";
import { WizVariantBar } from "./WizVariantBar";

// Web variants are 560 px wide; Mobile hugs its count.
const mapping: FigmaMapping = {
  render: (p) => {
    const mobile = p.Layout === "Mobile";
    return (
      <div style={{ width: mobile ? "fit-content" : 560 }}>
        <WizVariantBar
          layout={mobile ? "mobile" : "web"}
          status={p.Status === "Complete" ? "complete" : "in-progress"}
          count={String(p.Count ?? "0/3 variants added")}
          linkLabel={String(p["Link label"] ?? "Add variants")}
          showLink={p["Show link"] !== false}
          onAddVariants={() => {}}
        />
      </div>
    );
  },
};
export default mapping;
