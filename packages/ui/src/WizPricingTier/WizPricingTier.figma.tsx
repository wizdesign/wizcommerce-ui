import { styled } from "@mui/material/styles";
import type { FigmaMapping } from "../_story/figma";
import { color } from "../theme";
import { WizPricingTable } from "../WizPricingTable/WizPricingTable";
import { WizPricingTier } from "./WizPricingTier";

const NoLeftEdge = styled("span")(({ theme }) => ({
  position: "absolute",
  left: 0,
  top: 1,
  bottom: 1,
  width: 1,
  background: color(theme, "background/surface"),
}));

const mapping: FigmaMapping = {
  // A tier only renders inside the table. Figma draws this component on its own, outside the
  // table's rounded clip, so the corners are square here.
  // Figma `First tier` draws the left edge. In code the table always draws it on its first tier,
  // so a lone Default tier with `First tier` off covers that 1 px edge with the surface colour.
  // (Active draws its own bold border on all four sides.)
  render: (p) => (
    <div style={{ position: "relative", width: "fit-content" }}>
      <WizPricingTable style={{ borderRadius: 0 }}>
        <WizPricingTier
          range={String(p.Range)}
          price={String(p.Price)}
          active={p.State === "Active"}
        />
      </WizPricingTable>
      {p["First tier"] !== true && p.State !== "Active" && <NoLeftEdge aria-hidden="true" />}
    </div>
  ),
};
export default mapping;
