import type { FigmaMapping } from "../_story/figma";
import data from "../../../../design-data/components/WizWaveform.json";
import { WizWaveform } from "./WizWaveform";

interface Node {
  h: number;
  c?: Node[];
}
// The frozen sample in Figma, turned back into levels: height = 2 + level × 20.
const levels = (variant: string) =>
  ((data.variants.find((v) => v.name === variant)?.tree as Node | undefined)?.c ?? []).map(
    (bar) => (bar.h - 2) / 20,
  );

const mapping: FigmaMapping = {
  render: (p) => (
    <WizWaveform
      levels={levels(`State=${String(p.State)}`)}
      state={p.State === "Paused" ? "paused" : "live"}
    />
  ),
};
export default mapping;
