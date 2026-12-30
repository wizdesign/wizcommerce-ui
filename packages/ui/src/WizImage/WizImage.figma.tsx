import type { FigmaMapping } from "../_story/figma";
import { WizImage } from "./WizImage";
import type { WizImageType } from "./WizImage.types";

const TYPE: Record<string, WizImageType> = {
  Thumbnail: "thumbnail",
  Row: "row",
  "Category Card": "category-card",
  Card: "card",
  "WizPilot Card": "wizpilot-card",
  Main: "main",
};

const mapping: FigmaMapping = {
  render: (p) => {
    const logo = p.Product === "Logo";
    return (
      <WizImage
        type={TYPE[String(p.Type)] ?? "row"}
        src={
          logo ? "/figma-assets/wiz-image-sample-logo.png" : "/figma-assets/wiz-image-photo.jpg"
        }
        alt={logo ? "Brand logo" : "Pendant lamp"}
        fit={logo ? "contain" : "cover"}
        empty={p.Empty === true}
        border={p.Border === true}
      />
    );
  },
};
export default mapping;
