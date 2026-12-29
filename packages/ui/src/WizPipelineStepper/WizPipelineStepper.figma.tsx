import type { FigmaMapping } from "../_story/figma";
import { WizPipelineStepper } from "./WizPipelineStepper";

// Figma draws one fixed pipeline per variant; the current stage's name comes from the
// "Current Stage Label" text property.
const BASE = ["Lead", "Qualified", "Sampling", "Proposal", "Negotiation", "Won", "Delivered"];

const mapping: FigmaMapping = {
  render: (p) => {
    const type = String(p.Type);
    const won = String(p.Won);
    const compact = type === "Compact";
    const current = compact
      ? won === "True"
        ? 7
        : won === "Lost"
          ? 3
          : 4
      : won === "True"
        ? 6
        : 4;
    const stages = [...BASE];
    // Won=False reads its own text property ("Current stage: Quote sent"); Won=True reads
    // "Current Stage Label" ("Current stage: Won").
    const named = String(
      (won === "False" ? p["Current Stage Label · Not won"] : p["Current Stage Label"]) ?? "",
    ).replace(/^Current stage:\s*/, "");
    if (named && !compact) stages[current - 1] = named;
    // Stage 7, then Stage 6, trim the pipeline from the end.
    const count = p["Stage 6"] === false ? 5 : p["Stage 7"] === false ? 6 : 7;
    const skipped =
      type === "Stage Skip" ? (won === "True" ? [2, 3, 4, 5] : [2, 3]) : undefined;
    return (
      <WizPipelineStepper
        stages={stages.slice(0, count)}
        current={Math.min(current, count)}
        skipped={skipped}
        outcome={won === "True" ? "won" : won === "Lost" ? "lost" : "open"}
        size={compact ? "compact" : "default"}
      />
    );
  },
};
export default mapping;
