import type { FigmaMapping } from "../_story/figma";
import { WizUsageMeter } from "./WizUsageMeter";

// What each Figma variant shows, with plan 6,000 and cap 7,200:
// On track: plan zone 275 of 596 px used. Over plan: overage 48 of 120 px. Paused: full.
const USED: Record<string, number> = {
  "On track": (6000 * 275) / 596,
  "Over plan": 6000 + 1200 * (48 / 120),
  Paused: 7200,
};

const mapping: FigmaMapping = {
  render: (p) => (
    <WizUsageMeter
      aria-label="WizPilot credits"
      used={USED[String(p.State)]!}
      plan={6000}
      cap={7200}
      paused={p.State === "Paused"}
      planLabel={String(p["Plan label"])}
      capLabel={String(p["Cap label"])}
    />
  ),
};
export default mapping;
