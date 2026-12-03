import type { FigmaMapping } from "../_story/figma";
import { WizCardBrand } from "./WizCardBrand";
import type { WizCardBrandName } from "./WizCardBrand.types";

const mapping: FigmaMapping = {
  render: (p) => (
    <WizCardBrand
      brand={String(p.Brand).toLowerCase() as WizCardBrandName}
      label={String(p.Label)}
    />
  ),
};
export default mapping;
