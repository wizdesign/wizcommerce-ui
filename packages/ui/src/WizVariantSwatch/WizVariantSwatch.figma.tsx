import type { FigmaMapping } from "../_story/figma";
import { useTheme } from "@mui/material/styles";
import { color } from "../theme";
import { WizVariantSwatch } from "./WizVariantSwatch";

// Figma's Color swatch uses secondary/main as a sample product colour.
function Swatch(props: Parameters<typeof WizVariantSwatch>[0]) {
  const theme = useTheme();
  return (
    <WizVariantSwatch
      {...props}
      swatch={props.content === "color" ? color(theme, "secondary/main") : undefined}
    />
  );
}

const mapping: FigmaMapping = {
  render: (p) => (
    <Swatch
      content={String(p.Content).toLowerCase() as "image" | "color" | "text"}
      label={String(p["Label text"])}
      caption={String(p.Caption)}
      showLabel={p.Label === true}
      src="/figma-assets/swatch.jpg"
      size={p.Size as "sm" | "md" | "lg"}
      selected={p.State === "Selected"}
      unavailable={p.State === "Unavailable"}
    />
  ),
  state: (p) => (p.State === "Focus" ? { focusVisible: true } : undefined),
};
export default mapping;
